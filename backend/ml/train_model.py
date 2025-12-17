"""
Train roommate compatibility ML model using scikit-learn.

This script:
1. Loads the synthetic training data
2. Trains a logistic regression model
3. Evaluates model performance
4. Saves the trained model and scaler
"""

import pandas as pd
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score
import joblib
import os

# Configuration
DATA_DIR = '../../training_data'  # Relative to backend/ml
MODEL_DIR = 'models'
RANDOM_STATE = 42


def load_training_data():
    """Load the generated training data."""
    print("Loading training data...")
    
    pairs_path = os.path.join(DATA_DIR, 'compatibility_pairs.csv')
    pairs_df = pd.read_csv(pairs_path)
    
    print(f"Loaded {len(pairs_df)} training pairs")
    print(f"Positive examples: {(pairs_df['compatible'] == 1).sum()}")
    print(f"Negative examples: {(pairs_df['compatible'] == 0).sum()}")
    
    return pairs_df


def prepare_features(pairs_df):
    """Prepare feature matrix and labels."""
    print("\nPreparing features...")
    
    # Feature columns
    feature_cols = [
        'budget_overlap_ratio',
        'budget_midpoint_diff',
        'smoking_match',
        'pets_match',
        'sleep_habits_match',
        'distance_miles',
        'age_difference',
        'same_university',
        'same_industry',
        'user1_verification_level',
        'user2_verification_level'
    ]
    
    X = pairs_df[feature_cols].values
    y = pairs_df['compatible'].values
    
    print(f"Feature matrix shape: {X.shape}")
    print(f"Label distribution: {np.bincount(y)}")
    
    return X, y, feature_cols


def train_model(X_train, y_train, X_test, y_test):
    """Train logistic regression model."""
    print("\nTraining logistic regression model...")
    
    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Train model with class balancing
    model = LogisticRegression(
        max_iter=1000,
        class_weight='balanced',  # Handle imbalanced classes
        random_state=RANDOM_STATE,
        solver='lbfgs'
    )
    
    model.fit(X_train_scaled, y_train)
    
    # Evaluate on training set
    train_score = model.score(X_train_scaled, y_train)
    print(f"Training accuracy: {train_score:.4f}")
    
    # Evaluate on test set
    test_score = model.score(X_test_scaled, y_test)
    print(f"Test accuracy: {test_score:.4f}")
    
    # Predictions
    y_pred = model.predict(X_test_scaled)
    y_pred_proba = model.predict_proba(X_test_scaled)[:, 1]
    
    # Detailed metrics
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=['Incompatible', 'Compatible']))
    
    print("\nConfusion Matrix:")
    print(confusion_matrix(y_test, y_pred))
    
    # ROC AUC Score
    try:
        roc_auc = roc_auc_score(y_test, y_pred_proba)
        print(f"\nROC AUC Score: {roc_auc:.4f}")
    except:
        print("\nROC AUC Score: Could not calculate (need both classes in test set)")
    
    # Cross-validation
    print("\nPerforming 5-fold cross-validation...")
    cv_scores = cross_val_score(model, X_train_scaled, y_train, cv=5, scoring='accuracy')
    print(f"CV Accuracy: {cv_scores.mean():.4f} (+/- {cv_scores.std() * 2:.4f})")
    
    return model, scaler


def display_feature_importance(model, feature_cols):
    """Display feature importance from model coefficients."""
    print("\nFeature Importance (Coefficients):")
    
    coefficients = model.coef_[0]
    feature_importance = pd.DataFrame({
        'feature': feature_cols,
        'coefficient': coefficients,
        'abs_coefficient': np.abs(coefficients)
    }).sort_values('abs_coefficient', ascending=False)
    
    print(feature_importance.to_string(index=False))
    
    return feature_importance


def save_model(model, scaler, feature_cols):
    """Save trained model and scaler."""
    print("\nSaving model and scaler...")
    
    # Create models directory
    os.makedirs(MODEL_DIR, exist_ok=True)
    
    # Save model
    model_path = os.path.join(MODEL_DIR, 'compatibility_model.pkl')
    joblib.dump(model, model_path)
    print(f"Model saved to: {model_path}")
    
    # Save scaler
    scaler_path = os.path.join(MODEL_DIR, 'feature_scaler.pkl')
    joblib.dump(scaler, scaler_path)
    print(f"Scaler saved to: {scaler_path}")
    
    # Save feature names for reference
    feature_path = os.path.join(MODEL_DIR, 'feature_names.pkl')
    joblib.dump(feature_cols, feature_path)
    print(f"Feature names saved to: {feature_path}")


def test_prediction(model, scaler, feature_cols):
    """Test the model with sample predictions."""
    print("\nTesting model with sample predictions...")
    
    # Sample 1: High compatibility
    sample1 = {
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
    
    # Sample 2: Low compatibility
    sample2 = {
        'budget_overlap_ratio': 0.1,
        'budget_midpoint_diff': 800,
        'smoking_match': 0,
        'pets_match': 0,
        'sleep_habits_match': 0,
        'distance_miles': 15,
        'age_difference': 8,
        'same_university': 0,
        'same_industry': 0,
        'user1_verification_level': 0,
        'user2_verification_level': 1
    }
    
    # Convert to feature vectors
    X_sample1 = np.array([[sample1[col] for col in feature_cols]])
    X_sample2 = np.array([[sample2[col] for col in feature_cols]])
    
    # Scale and predict
    X_sample1_scaled = scaler.transform(X_sample1)
    X_sample2_scaled = scaler.transform(X_sample2)
    
    pred1 = model.predict_proba(X_sample1_scaled)[0]
    pred2 = model.predict_proba(X_sample2_scaled)[0]
    
    print("\nSample 1 (High compatibility features):")
    print(f"  Prediction: {pred1[1]:.4f} (probability of compatibility)")
    print(f"  Class: {'Compatible' if pred1[1] > 0.5 else 'Incompatible'}")
    
    print("\nSample 2 (Low compatibility features):")
    print(f"  Prediction: {pred2[1]:.4f} (probability of compatibility)")
    print(f"  Class: {'Compatible' if pred2[1] > 0.5 else 'Incompatible'}")


def main():
    """Main training pipeline."""
    print("=" * 60)
    print("Roommate Compatibility ML Model Training")
    print("=" * 60)
    
    # Load data
    pairs_df = load_training_data()
    
    # Prepare features
    X, y, feature_cols = prepare_features(pairs_df)
    
    # Split data
    print("\nSplitting data (80% train, 20% test)...")
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RANDOM_STATE, stratify=y
    )
    print(f"Training set: {len(X_train)} samples")
    print(f"Test set: {len(X_test)} samples")
    
    # Train model
    model, scaler = train_model(X_train, y_train, X_test, y_test)
    
    # Display feature importance
    feature_importance = display_feature_importance(model, feature_cols)
    
    # Save model
    save_model(model, scaler, feature_cols)
    
    # Test predictions
    test_prediction(model, scaler, feature_cols)
    
    print("\n" + "=" * 60)
    print("✓ Model training complete!")
    print("=" * 60)
    print("\nNext steps:")
    print("1. Review model performance metrics above")
    print("2. Upload model files to AWS S3 (optional)")
    print("3. Deploy model to AWS SageMaker endpoint (for production)")
    print("4. Integrate ML predictions into the backend API")


if __name__ == '__main__':
    main()
