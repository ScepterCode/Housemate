# Roommate Compatibility ML Model

This directory contains the machine learning model for predicting roommate compatibility.

## Overview

The ML model uses logistic regression to predict compatibility between two users based on:
- Budget overlap
- Lifestyle preferences (smoking, pets, sleep habits)
- Location distance
- Age difference
- Role compatibility (same university/industry)
- Verification levels

## Files

- `generate_training_data.py` - Generates synthetic training data
- `train_model.py` - Trains the logistic regression model
- `deploy_sagemaker.py` - Deployment script for AWS SageMaker (optional)
- `requirements.txt` - Python dependencies
- `models/` - Trained model artifacts
  - `compatibility_model.pkl` - Trained logistic regression model
  - `feature_scaler.pkl` - StandardScaler for feature normalization
  - `feature_names.pkl` - Feature column names

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Generate training data:
```bash
python generate_training_data.py
```

3. Train the model:
```bash
python train_model.py
```

## Model Performance

- **Test Accuracy**: 96.5%
- **ROC AUC Score**: 0.9949
- **Cross-Validation Accuracy**: 96.98% (±1.04%)

### Feature Importance

The most important features for predicting compatibility:
1. **Distance** (negative correlation) - Users closer together are more compatible
2. **Budget Overlap** (positive correlation) - Overlapping budget ranges increase compatibility
3. **Budget Midpoint Difference** (negative correlation) - Similar budget preferences matter
4. **Sleep Habits Match** - Matching sleep schedules improve compatibility
5. **Smoking Match** - Matching smoking preferences are important

## Usage

### Local Prediction

```python
import joblib
import numpy as np

# Load model and scaler
model = joblib.load('models/compatibility_model.pkl')
scaler = joblib.load('models/feature_scaler.pkl')
feature_names = joblib.load('models/feature_names.pkl')

# Prepare features
features = {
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

# Convert to feature vector
X = np.array([[features[col] for col in feature_names]])

# Scale and predict
X_scaled = scaler.transform(X)
probability = model.predict_proba(X_scaled)[0][1]

print(f"Compatibility probability: {probability:.4f}")
```

### AWS SageMaker Deployment (Optional)

For production deployment:

```bash
python deploy_sagemaker.py
```

This will:
1. Upload model artifacts to S3
2. Create a SageMaker endpoint
3. Return the endpoint URL for API integration

## Integration with Backend API

The model is integrated into the backend API through the ML service:
- `backend/src/services/ml.service.ts` - ML prediction service
- Predictions are cached in Redis with 24-hour TTL
- Used to adjust static compatibility scores

## Retraining

The model should be retrained periodically with real user interaction data:

1. Collect interaction data (accepts, rejects, messages)
2. Label data based on user behavior
3. Combine with synthetic data
4. Retrain model using `train_model.py`
5. Evaluate performance and deploy if improved

## Notes

- The current model uses synthetic data for MVP
- Real user data will improve accuracy significantly
- Model should be retrained monthly or when 1,000+ new interactions are collected
- Monitor prediction distribution to detect model drift
