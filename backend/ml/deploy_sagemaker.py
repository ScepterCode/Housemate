"""
Deploy the trained model to AWS SageMaker.

This script:
1. Uploads model artifacts to S3
2. Creates a SageMaker model
3. Creates an endpoint configuration
4. Deploys the model to an endpoint

Note: This requires AWS credentials and proper IAM permissions.
"""

import boto3
import joblib
import tarfile
import os
from datetime import datetime

# Configuration
MODEL_DIR = 'models'
S3_BUCKET = 'housemate-ml-models'  # Update with your S3 bucket name
MODEL_NAME = 'roommate-compatibility-model'
ENDPOINT_NAME = 'housemate-compatibility-endpoint'
INSTANCE_TYPE = 'ml.t2.medium'  # Smallest instance for MVP
REGION = 'us-east-1'


def create_model_archive():
    """Create a tar.gz archive of model artifacts."""
    print("Creating model archive...")
    
    archive_path = 'model.tar.gz'
    
    with tarfile.open(archive_path, 'w:gz') as tar:
        tar.add(os.path.join(MODEL_DIR, 'compatibility_model.pkl'), arcname='model.pkl')
        tar.add(os.path.join(MODEL_DIR, 'feature_scaler.pkl'), arcname='scaler.pkl')
        tar.add(os.path.join(MODEL_DIR, 'feature_names.pkl'), arcname='features.pkl')
    
    print(f"Model archive created: {archive_path}")
    return archive_path


def upload_to_s3(archive_path):
    """Upload model archive to S3."""
    print(f"Uploading model to S3 bucket: {S3_BUCKET}...")
    
    s3_client = boto3.client('s3', region_name=REGION)
    
    timestamp = datetime.now().strftime('%Y%m%d-%H%M%S')
    s3_key = f'models/{MODEL_NAME}/{timestamp}/model.tar.gz'
    
    try:
        s3_client.upload_file(archive_path, S3_BUCKET, s3_key)
        s3_uri = f's3://{S3_BUCKET}/{s3_key}'
        print(f"Model uploaded to: {s3_uri}")
        return s3_uri
    except Exception as e:
        print(f"Error uploading to S3: {e}")
        raise


def create_sagemaker_model(model_data_url):
    """Create a SageMaker model."""
    print("Creating SageMaker model...")
    
    sagemaker_client = boto3.client('sagemaker', region_name=REGION)
    
    # Get the SageMaker execution role
    # In production, this should be configured properly
    role_arn = os.environ.get('SAGEMAKER_ROLE_ARN')
    if not role_arn:
        print("Error: SAGEMAKER_ROLE_ARN environment variable not set")
        print("Please set it to your SageMaker execution role ARN")
        return None
    
    # Use scikit-learn container
    # Get the latest scikit-learn container image
    account_id = boto3.client('sts').get_caller_identity()['Account']
    image_uri = f'{account_id}.dkr.ecr.{REGION}.amazonaws.com/sagemaker-scikit-learn:1.0-1-cpu-py3'
    
    timestamp = datetime.now().strftime('%Y%m%d-%H%M%S')
    model_name = f'{MODEL_NAME}-{timestamp}'
    
    try:
        response = sagemaker_client.create_model(
            ModelName=model_name,
            PrimaryContainer={
                'Image': image_uri,
                'ModelDataUrl': model_data_url,
                'Environment': {
                    'SAGEMAKER_PROGRAM': 'inference.py',
                    'SAGEMAKER_SUBMIT_DIRECTORY': model_data_url
                }
            },
            ExecutionRoleArn=role_arn
        )
        
        print(f"SageMaker model created: {model_name}")
        return model_name
    except Exception as e:
        print(f"Error creating SageMaker model: {e}")
        raise


def create_endpoint_config(model_name):
    """Create an endpoint configuration."""
    print("Creating endpoint configuration...")
    
    sagemaker_client = boto3.client('sagemaker', region_name=REGION)
    
    timestamp = datetime.now().strftime('%Y%m%d-%H%M%S')
    config_name = f'{MODEL_NAME}-config-{timestamp}'
    
    try:
        response = sagemaker_client.create_endpoint_config(
            EndpointConfigName=config_name,
            ProductionVariants=[{
                'VariantName': 'AllTraffic',
                'ModelName': model_name,
                'InitialInstanceCount': 1,
                'InstanceType': INSTANCE_TYPE,
                'InitialVariantWeight': 1.0
            }]
        )
        
        print(f"Endpoint configuration created: {config_name}")
        return config_name
    except Exception as e:
        print(f"Error creating endpoint configuration: {e}")
        raise


def create_or_update_endpoint(config_name):
    """Create or update the SageMaker endpoint."""
    print(f"Creating/updating endpoint: {ENDPOINT_NAME}...")
    
    sagemaker_client = boto3.client('sagemaker', region_name=REGION)
    
    try:
        # Check if endpoint exists
        try:
            sagemaker_client.describe_endpoint(EndpointName=ENDPOINT_NAME)
            endpoint_exists = True
        except sagemaker_client.exceptions.ClientError:
            endpoint_exists = False
        
        if endpoint_exists:
            # Update existing endpoint
            print("Endpoint exists, updating...")
            response = sagemaker_client.update_endpoint(
                EndpointName=ENDPOINT_NAME,
                EndpointConfigName=config_name
            )
        else:
            # Create new endpoint
            print("Creating new endpoint...")
            response = sagemaker_client.create_endpoint(
                EndpointName=ENDPOINT_NAME,
                EndpointConfigName=config_name
            )
        
        print(f"Endpoint operation initiated: {ENDPOINT_NAME}")
        print("Waiting for endpoint to be in service (this may take several minutes)...")
        
        waiter = sagemaker_client.get_waiter('endpoint_in_service')
        waiter.wait(EndpointName=ENDPOINT_NAME)
        
        print(f"✓ Endpoint is now in service: {ENDPOINT_NAME}")
        return ENDPOINT_NAME
        
    except Exception as e:
        print(f"Error creating/updating endpoint: {e}")
        raise


def test_endpoint():
    """Test the deployed endpoint with a sample prediction."""
    print("\nTesting endpoint...")
    
    runtime_client = boto3.client('sagemaker-runtime', region_name=REGION)
    
    # Sample input
    sample_input = {
        'budget_overlap_ratio': 0.8,
        'budget_midpoint_diff': 100,
        'smoking_match': 1,
        'pets_match': 1,
        'sleep_habits_match': 1,
        'distance_miles': 1.5,
        'age_difference': 2,
        'same_university': 1,
        'same_industry': 0,
        'user1_verification_level': 2,
        'user2_verification_level': 2
    }
    
    try:
        response = runtime_client.invoke_endpoint(
            EndpointName=ENDPOINT_NAME,
            ContentType='application/json',
            Body=str(sample_input)
        )
        
        result = response['Body'].read().decode()
        print(f"Test prediction result: {result}")
        
    except Exception as e:
        print(f"Error testing endpoint: {e}")


def main():
    """Main deployment pipeline."""
    print("=" * 60)
    print("AWS SageMaker Model Deployment")
    print("=" * 60)
    
    try:
        # Step 1: Create model archive
        archive_path = create_model_archive()
        
        # Step 2: Upload to S3
        model_data_url = upload_to_s3(archive_path)
        
        # Step 3: Create SageMaker model
        model_name = create_sagemaker_model(model_data_url)
        if not model_name:
            return
        
        # Step 4: Create endpoint configuration
        config_name = create_endpoint_config(model_name)
        
        # Step 5: Create or update endpoint
        endpoint_name = create_or_update_endpoint(config_name)
        
        # Step 6: Test endpoint
        test_endpoint()
        
        print("\n" + "=" * 60)
        print("✓ Deployment complete!")
        print("=" * 60)
        print(f"\nEndpoint Name: {endpoint_name}")
        print(f"Region: {REGION}")
        print(f"\nTo use this endpoint in your application:")
        print(f"1. Update SAGEMAKER_ENDPOINT_NAME in your .env file")
        print(f"2. Ensure your application has IAM permissions to invoke the endpoint")
        print(f"3. Use the ML service to make predictions")
        
        # Cleanup
        if os.path.exists(archive_path):
            os.remove(archive_path)
            print(f"\nCleaned up temporary file: {archive_path}")
        
    except Exception as e:
        print(f"\n✗ Deployment failed: {e}")
        print("\nPlease check:")
        print("1. AWS credentials are configured")
        print("2. SAGEMAKER_ROLE_ARN environment variable is set")
        print("3. S3 bucket exists and you have permissions")
        print("4. IAM role has necessary SageMaker permissions")


if __name__ == '__main__':
    # Check for required environment variables
    if not os.environ.get('AWS_ACCESS_KEY_ID'):
        print("Warning: AWS credentials not found in environment")
        print("Please configure AWS credentials before running this script")
        print("\nOptions:")
        print("1. Set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY environment variables")
        print("2. Configure AWS CLI: aws configure")
        print("3. Use IAM role (if running on EC2/ECS)")
        exit(1)
    
    main()
