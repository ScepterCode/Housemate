"""
ML Model Prediction Script
Called by Node.js backend to make compatibility predictions
"""

import sys
import json
import joblib
import numpy as np
import os

# Get the directory of this script
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(SCRIPT_DIR, 'models')


def load_model():
    """Load the trained model, scaler, and feature names."""
    model_path = os.path.join(MODEL_DIR, 'compatibility_model.pkl')
    scaler_path = os.path.join(MODEL_DIR, 'feature_scaler.pkl')
    features_path = os.path.join(MODEL_DIR, 'feature_names.pkl')
    
    model = joblib.load(model_path)
    scaler = joblib.load(scaler_path)
    feature_names = joblib.load(features_path)
    
    return model, scaler, feature_names


def predict(features_dict):
    """Make a prediction given feature dictionary."""
    try:
        # Load model artifacts
        model, scaler, feature_names = load_model()
        
        # Convert features dict to array in correct order
        X = np.array([[features_dict[col] for col in feature_names]])
        
        # Scale features
        X_scaled = scaler.transform(X)
        
        # Get probability prediction
        probability = model.predict_proba(X_scaled)[0][1]
        
        return {
            'probability': float(probability),
            'success': True
        }
    
    except Exception as e:
        return {
            'probability': 0.5,  # Neutral prediction on error
            'success': False,
            'error': str(e)
        }


def main():
    """Main entry point."""
    if len(sys.argv) < 2:
        print(json.dumps({'error': 'No features provided', 'probability': 0.5}))
        sys.exit(1)
    
    try:
        # Parse features from command line argument
        features_json = sys.argv[1]
        features = json.loads(features_json)
        
        # Make prediction
        result = predict(features)
        
        # Output result as JSON
        print(json.dumps(result))
        
        # Exit with appropriate code
        sys.exit(0 if result['success'] else 1)
    
    except Exception as e:
        print(json.dumps({'error': str(e), 'probability': 0.5}))
        sys.exit(1)


if __name__ == '__main__':
    main()
