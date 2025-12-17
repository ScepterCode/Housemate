#!/bin/bash

# Setup CloudWatch Monitoring for Housemate API
# This script creates CloudWatch dashboards and alarms

set -e

# Configuration
AWS_REGION="${AWS_REGION:-us-east-1}"
STACK_NAME="housemate-monitoring"
DASHBOARD_FILE="cloudwatch-dashboard.json"
ALARMS_FILE="cloudwatch-alarms.yml"

echo "Setting up CloudWatch monitoring for Housemate API..."
echo "Region: $AWS_REGION"

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo "Error: AWS CLI is not installed. Please install it first."
    exit 1
fi

# Check if jq is installed (for JSON processing)
if ! command -v jq &> /dev/null; then
    echo "Warning: jq is not installed. Dashboard creation may fail."
fi

# Create CloudWatch Dashboard
echo "Creating CloudWatch dashboard..."
if [ -f "$DASHBOARD_FILE" ]; then
    DASHBOARD_NAME=$(jq -r '.dashboardName' "$DASHBOARD_FILE")
    DASHBOARD_BODY=$(jq -c '.dashboardBody' "$DASHBOARD_FILE")
    
    aws cloudwatch put-dashboard \
        --dashboard-name "$DASHBOARD_NAME" \
        --dashboard-body "$DASHBOARD_BODY" \
        --region "$AWS_REGION"
    
    echo "✓ Dashboard '$DASHBOARD_NAME' created successfully"
else
    echo "Warning: Dashboard file not found: $DASHBOARD_FILE"
fi

# Deploy CloudWatch Alarms using CloudFormation
echo "Deploying CloudWatch alarms..."
if [ -f "$ALARMS_FILE" ]; then
    aws cloudformation deploy \
        --template-file "$ALARMS_FILE" \
        --stack-name "$STACK_NAME" \
        --region "$AWS_REGION" \
        --capabilities CAPABILITY_IAM \
        --no-fail-on-empty-changeset
    
    echo "✓ Alarms deployed successfully"
else
    echo "Warning: Alarms file not found: $ALARMS_FILE"
fi

# Create Log Groups if they don't exist
echo "Creating CloudWatch Log Groups..."
LOG_GROUPS=(
    "/aws/housemate/api"
    "/aws/housemate/lambda/video-processor"
    "/aws/housemate/ml"
)

for LOG_GROUP in "${LOG_GROUPS[@]}"; do
    if aws logs describe-log-groups --log-group-name-prefix "$LOG_GROUP" --region "$AWS_REGION" | grep -q "$LOG_GROUP"; then
        echo "Log group $LOG_GROUP already exists"
    else
        aws logs create-log-group --log-group-name "$LOG_GROUP" --region "$AWS_REGION"
        echo "✓ Created log group: $LOG_GROUP"
    fi
    
    # Set retention policy (30 days)
    aws logs put-retention-policy \
        --log-group-name "$LOG_GROUP" \
        --retention-in-days 30 \
        --region "$AWS_REGION" || true
done

# Create Metric Filters for custom metrics
echo "Creating metric filters..."

# API Error Rate Metric Filter
aws logs put-metric-filter \
    --log-group-name "/aws/housemate/api" \
    --filter-name "APIErrorRate" \
    --filter-pattern '[timestamp, request_id, level=ERROR, ...]' \
    --metric-transformations \
        metricName=APIErrors,metricNamespace=Housemate/API,metricValue=1,defaultValue=0 \
    --region "$AWS_REGION" || true

# API Response Time Metric Filter
aws logs put-metric-filter \
    --log-group-name "/aws/housemate/api" \
    --filter-name "APIResponseTime" \
    --filter-pattern '[timestamp, request_id, level, type=api_metrics, ..., responseTime]' \
    --metric-transformations \
        metricName=ResponseTime,metricNamespace=Housemate/API,metricValue='$responseTime',unit=Milliseconds \
    --region "$AWS_REGION" || true

# ML Model Latency Metric Filter
aws logs put-metric-filter \
    --log-group-name "/aws/housemate/api" \
    --filter-name "MLModelLatency" \
    --filter-pattern '[timestamp, request_id, level, type=ml_metrics, ..., latency]' \
    --metric-transformations \
        metricName=MLLatency,metricNamespace=Housemate/ML,metricValue='$latency',unit=Milliseconds \
    --region "$AWS_REGION" || true

echo "✓ Metric filters created"

# Output dashboard URL
DASHBOARD_URL="https://console.aws.amazon.com/cloudwatch/home?region=${AWS_REGION}#dashboards:name=${DASHBOARD_NAME}"
echo ""
echo "========================================="
echo "Monitoring setup complete!"
echo "========================================="
echo ""
echo "Dashboard URL: $DASHBOARD_URL"
echo ""
echo "Next steps:"
echo "1. Verify the dashboard in CloudWatch console"
echo "2. Subscribe to the SNS topic for alerts"
echo "3. Test alarms by triggering threshold conditions"
echo ""
