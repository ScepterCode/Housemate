"""
Generate synthetic training data for roommate compatibility ML model.

This script creates:
1. 1,000 synthetic user profiles with realistic distributions
2. 5,000 pairwise compatibility labels based on domain rules
3. CSV files for training data
"""

import pandas as pd
import numpy as np
from datetime import datetime
import random
import os

# Set random seed for reproducibility
np.random.seed(42)
random.seed(42)

# Configuration
NUM_PROFILES = 1000
NUM_PAIRS = 5000
OUTPUT_DIR = 'training_data'

# Define realistic distributions
ROLES = ['student', 'professional']
GENDERS = ['male', 'female', 'non-binary']
SLEEP_HABITS = ['night_owl', 'early_bird', 'flexible']
UNIVERSITIES = ['NYU', 'Boston University', 'UT Austin', 'UC Berkeley', 'Stanford']
INDUSTRIES = ['Tech', 'Finance', 'Healthcare', 'Education', 'Marketing']

# Cities with coordinates (for location-based matching)
CITIES = {
    'New York': {'lat': 40.7128, 'lng': -74.0060},
    'Boston': {'lat': 42.3601, 'lng': -71.0589},
    'Austin': {'lat': 30.2672, 'lng': -97.7431},
    'San Francisco': {'lat': 37.7749, 'lng': -122.4194}
}


def generate_user_profiles(num_profiles):
    """Generate synthetic user profiles with realistic distributions."""
    profiles = []
    
    for i in range(num_profiles):
        role = random.choice(ROLES)
        
        # Age distribution based on role
        if role == 'student':
            age = np.random.randint(18, 23)
        else:  # professional
            age = np.random.randint(22, 31)
        
        # Budget distribution (higher for professionals)
        if role == 'student':
            budget_min = np.random.randint(500, 1000)
            budget_range = np.random.randint(200, 500)
        else:
            budget_min = np.random.randint(1000, 1800)
            budget_range = np.random.randint(300, 700)
        
        budget_max = budget_min + budget_range
        
        # Lifestyle preferences (realistic distributions)
        smoking = random.random() < 0.15  # 15% smokers
        pets_allowed = random.random() < 0.40  # 40% pet-friendly
        sleep_habits = random.choice(SLEEP_HABITS)
        
        # Location (city)
        city = random.choice(list(CITIES.keys()))
        city_coords = CITIES[city]
        
        # Add some variation to coordinates (within ~5 miles)
        lat_variation = np.random.uniform(-0.05, 0.05)
        lng_variation = np.random.uniform(-0.05, 0.05)
        
        # Role-specific fields
        university = random.choice(UNIVERSITIES) if role == 'student' else None
        industry = random.choice(INDUSTRIES) if role == 'professional' else None
        
        # Verification level (basic or premium)
        verification_level = random.choice(['basic', 'premium'])
        
        profile = {
            'user_id': f'usr_{i:04d}',
            'role': role,
            'age': age,
            'gender': random.choice(GENDERS),
            'budget_min': budget_min,
            'budget_max': budget_max,
            'smoking': smoking,
            'pets_allowed': pets_allowed,
            'sleep_habits': sleep_habits,
            'city': city,
            'latitude': city_coords['lat'] + lat_variation,
            'longitude': city_coords['lng'] + lng_variation,
            'university': university,
            'industry': industry,
            'verification_level': verification_level
        }
        
        profiles.append(profile)
    
    return pd.DataFrame(profiles)


def calculate_budget_overlap(user1, user2):
    """Calculate budget overlap ratio (0-1)."""
    overlap = max(0, min(user1['budget_max'], user2['budget_max']) - 
                     max(user1['budget_min'], user2['budget_min']))
    
    user1_range = user1['budget_max'] - user1['budget_min']
    user2_range = user2['budget_max'] - user2['budget_min']
    avg_range = (user1_range + user2_range) / 2
    
    return overlap / avg_range if avg_range > 0 else 0


def calculate_distance(user1, user2):
    """Calculate distance in miles using Haversine formula."""
    lat1, lon1 = user1['latitude'], user1['longitude']
    lat2, lon2 = user2['latitude'], user2['longitude']
    
    # Haversine formula
    R = 3959  # Earth's radius in miles
    
    lat1_rad = np.radians(lat1)
    lat2_rad = np.radians(lat2)
    delta_lat = np.radians(lat2 - lat1)
    delta_lon = np.radians(lon2 - lon1)
    
    a = np.sin(delta_lat/2)**2 + np.cos(lat1_rad) * np.cos(lat2_rad) * np.sin(delta_lon/2)**2
    c = 2 * np.arctan2(np.sqrt(a), np.sqrt(1-a))
    
    distance = R * c
    return distance


def calculate_compatibility_label(user1, user2):
    """
    Calculate compatibility label based on domain rules.
    Returns 1 (compatible) or 0 (not compatible).
    
    Compatibility rules:
    - High budget overlap (>50%) AND lifestyle matches (2+ out of 3) AND close distance (<3 miles) = Compatible
    - Low budget overlap (<20%) OR lifestyle mismatches (0 out of 3) OR far distance (>10 miles) = Not compatible
    - Otherwise = Neutral (excluded from training)
    """
    # Budget compatibility
    budget_overlap = calculate_budget_overlap(user1, user2)
    
    # Lifestyle compatibility
    lifestyle_matches = 0
    if user1['smoking'] == user2['smoking']:
        lifestyle_matches += 1
    if user1['pets_allowed'] == user2['pets_allowed']:
        lifestyle_matches += 1
    if user1['sleep_habits'] == user2['sleep_habits'] or \
       user1['sleep_habits'] == 'flexible' or user2['sleep_habits'] == 'flexible':
        lifestyle_matches += 1
    
    # Location compatibility
    distance = calculate_distance(user1, user2)
    
    # Role compatibility (students prefer students, professionals prefer professionals)
    same_role = user1['role'] == user2['role']
    
    # Verification bonus
    both_verified = (user1['verification_level'] == 'premium' and 
                     user2['verification_level'] == 'premium')
    
    # Determine compatibility
    # Positive examples (compatible)
    if (budget_overlap > 0.5 and lifestyle_matches >= 2 and distance < 3 and same_role):
        return 1
    
    # Strong positive (even with some distance if everything else matches)
    if (budget_overlap > 0.7 and lifestyle_matches == 3 and distance < 5 and same_role):
        return 1
    
    # Negative examples (not compatible)
    if (budget_overlap < 0.2 or lifestyle_matches == 0 or distance > 10):
        return 0
    
    # Strong negative
    if (budget_overlap < 0.1 and distance > 5):
        return 0
    
    # Neutral cases (return None to exclude from training)
    return None


def generate_pairwise_labels(profiles_df, num_pairs):
    """Generate pairwise compatibility labels."""
    pairs = []
    num_profiles = len(profiles_df)
    
    attempts = 0
    max_attempts = num_pairs * 10  # Prevent infinite loop
    
    while len(pairs) < num_pairs and attempts < max_attempts:
        attempts += 1
        
        # Randomly select two different users
        idx1, idx2 = random.sample(range(num_profiles), 2)
        user1 = profiles_df.iloc[idx1]
        user2 = profiles_df.iloc[idx2]
        
        # Calculate compatibility label
        label = calculate_compatibility_label(user1, user2)
        
        # Skip neutral cases
        if label is None:
            continue
        
        # Calculate features
        budget_overlap = calculate_budget_overlap(user1, user2)
        budget_midpoint_diff = abs((user1['budget_min'] + user1['budget_max']) / 2 - 
                                   (user2['budget_min'] + user2['budget_max']) / 2)
        
        smoking_match = int(user1['smoking'] == user2['smoking'])
        pets_match = int(user1['pets_allowed'] == user2['pets_allowed'])
        sleep_match = int(user1['sleep_habits'] == user2['sleep_habits'] or 
                         user1['sleep_habits'] == 'flexible' or 
                         user2['sleep_habits'] == 'flexible')
        
        distance = calculate_distance(user1, user2)
        age_diff = abs(user1['age'] - user2['age'])
        
        same_university = int(user1['university'] == user2['university']) if \
                         (user1['university'] is not None and user2['university'] is not None) else 0
        same_industry = int(user1['industry'] == user2['industry']) if \
                       (user1['industry'] is not None and user2['industry'] is not None) else 0
        
        verification_level_map = {'basic': 1, 'premium': 2}
        user1_verification = verification_level_map.get(user1['verification_level'], 0)
        user2_verification = verification_level_map.get(user2['verification_level'], 0)
        
        pair = {
            'user1_id': user1['user_id'],
            'user2_id': user2['user_id'],
            'budget_overlap_ratio': budget_overlap,
            'budget_midpoint_diff': budget_midpoint_diff,
            'smoking_match': smoking_match,
            'pets_match': pets_match,
            'sleep_habits_match': sleep_match,
            'distance_miles': distance,
            'age_difference': age_diff,
            'same_university': same_university,
            'same_industry': same_industry,
            'user1_verification_level': user1_verification,
            'user2_verification_level': user2_verification,
            'compatible': label
        }
        
        pairs.append(pair)
    
    return pd.DataFrame(pairs)


def main():
    """Main function to generate and save training data."""
    print("Generating synthetic training data...")
    print(f"Target: {NUM_PROFILES} profiles, {NUM_PAIRS} pairs")
    
    # Create output directory
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    
    # Generate user profiles
    print("\n1. Generating user profiles...")
    profiles_df = generate_user_profiles(NUM_PROFILES)
    print(f"   Generated {len(profiles_df)} profiles")
    
    # Display profile statistics
    print("\n   Profile Statistics:")
    print(f"   - Students: {(profiles_df['role'] == 'student').sum()}")
    print(f"   - Professionals: {(profiles_df['role'] == 'professional').sum()}")
    print(f"   - Smokers: {profiles_df['smoking'].sum()}")
    print(f"   - Pet-friendly: {profiles_df['pets_allowed'].sum()}")
    print(f"   - Budget range: ${profiles_df['budget_min'].min()}-${profiles_df['budget_max'].max()}")
    
    # Generate pairwise labels
    print("\n2. Generating pairwise compatibility labels...")
    pairs_df = generate_pairwise_labels(profiles_df, NUM_PAIRS)
    print(f"   Generated {len(pairs_df)} pairs")
    
    # Display label statistics
    print("\n   Label Statistics:")
    print(f"   - Compatible pairs: {(pairs_df['compatible'] == 1).sum()}")
    print(f"   - Incompatible pairs: {(pairs_df['compatible'] == 0).sum()}")
    print(f"   - Class balance: {(pairs_df['compatible'] == 1).sum() / len(pairs_df) * 100:.1f}% positive")
    
    # Save to CSV
    profiles_path = os.path.join(OUTPUT_DIR, 'user_profiles.csv')
    pairs_path = os.path.join(OUTPUT_DIR, 'compatibility_pairs.csv')
    
    profiles_df.to_csv(profiles_path, index=False)
    pairs_df.to_csv(pairs_path, index=False)
    
    print(f"\n3. Saved training data:")
    print(f"   - Profiles: {profiles_path}")
    print(f"   - Pairs: {pairs_path}")
    
    # Display sample data
    print("\n4. Sample profiles:")
    print(profiles_df.head(3).to_string())
    
    print("\n5. Sample pairs:")
    print(pairs_df.head(3).to_string())
    
    print("\n✓ Training data generation complete!")
    print(f"\nNext steps:")
    print(f"1. Review the generated data in {OUTPUT_DIR}/")
    print(f"2. Upload to AWS S3 for model training")
    print(f"3. Train the ML model using train_model.py")


if __name__ == '__main__':
    main()
