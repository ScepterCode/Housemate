/**
 * Compatibility Scoring Utilities
 * Implements the weighted scoring formula for roommate matching
 * Formula: Total Score = (Budget × 0.4) + (Lifestyle × 0.3) + (Location × 0.3)
 */

export interface BudgetRange {
  budget_min: number;
  budget_max: number;
}

export interface LifestylePreferences {
  smoking: boolean;
  pets_allowed: boolean;
  sleep_habits: 'night_owl' | 'early_bird' | 'flexible';
}

export interface CompatibilityBreakdown {
  budget: number;
  lifestyle: number;
  location: number;
}

export interface CompatibilityResult {
  score: number;
  breakdown: CompatibilityBreakdown;
}

/**
 * Calculate budget compatibility score based on overlap
 * @param user1 First user's budget range
 * @param user2 Second user's budget range
 * @returns Score from 0-100
 */
export function calculateBudgetScore(user1: BudgetRange, user2: BudgetRange): number {
  // Calculate overlap between budget ranges
  const overlapStart = Math.max(user1.budget_min, user2.budget_min);
  const overlapEnd = Math.min(user1.budget_max, user2.budget_max);
  const overlap = Math.max(0, overlapEnd - overlapStart);

  // Calculate average range
  const user1Range = user1.budget_max - user1.budget_min;
  const user2Range = user2.budget_max - user2.budget_min;
  const avgRange = (user1Range + user2Range) / 2;

  // Return percentage score
  if (avgRange === 0) {
    // If both have zero range (same min and max), check if they match
    return user1.budget_min === user2.budget_min ? 100 : 0;
  }

  return Math.min(100, (overlap / avgRange) * 100);
}

/**
 * Calculate lifestyle compatibility score
 * Weights: smoking (33.3%), pets (33.3%), sleep habits (33.3%)
 * @param user1 First user's lifestyle preferences
 * @param user2 Second user's lifestyle preferences
 * @returns Score from 0-100
 */
export function calculateLifestyleScore(
  user1: LifestylePreferences,
  user2: LifestylePreferences
): number {
  let score = 0;

  // Smoking compatibility (33.3% of lifestyle score)
  if (user1.smoking === user2.smoking) {
    score += 33.3;
  }

  // Pet compatibility (33.3% of lifestyle score)
  if (user1.pets_allowed === user2.pets_allowed) {
    score += 33.3;
  }

  // Sleep habits compatibility (33.3% of lifestyle score)
  if (
    user1.sleep_habits === user2.sleep_habits ||
    user1.sleep_habits === 'flexible' ||
    user2.sleep_habits === 'flexible'
  ) {
    score += 33.4; // Slightly higher to round to 100
  }

  return Math.round(score);
}

/**
 * Calculate location compatibility score based on distance
 * Score decreases linearly from 100% at 0 miles to 0% at 5 miles
 * @param distanceMiles Distance between locations in miles
 * @returns Score from 0-100
 */
export function calculateLocationScore(distanceMiles: number): number {
  const maxDistance = 5; // Maximum distance in miles

  if (distanceMiles >= maxDistance) {
    return 0;
  }

  if (distanceMiles <= 0) {
    return 100;
  }

  // Linear decrease from 100 to 0 over 5 miles
  const score = (1 - distanceMiles / maxDistance) * 100;
  return Math.round(Math.max(0, Math.min(100, score)));
}

/**
 * Calculate overall compatibility score with weighted formula
 * @param budgetScore Budget compatibility (0-100)
 * @param lifestyleScore Lifestyle compatibility (0-100)
 * @param locationScore Location compatibility (0-100)
 * @returns Overall compatibility score (0-100)
 */
export function calculateWeightedScore(
  budgetScore: number,
  lifestyleScore: number,
  locationScore: number
): number {
  // Weighted formula: 40% budget, 30% lifestyle, 30% location
  const weightedScore = budgetScore * 0.4 + lifestyleScore * 0.3 + locationScore * 0.3;

  return Math.round(Math.max(0, Math.min(100, weightedScore)));
}

/**
 * Calculate complete compatibility between two users
 * @param user1Budget First user's budget range
 * @param user1Lifestyle First user's lifestyle preferences
 * @param user2Budget Second user's budget range
 * @param user2Lifestyle Second user's lifestyle preferences
 * @param distanceMiles Distance between users in miles
 * @param mlAdjustment Optional ML adjustment to apply (0-1 probability)
 * @returns Compatibility result with score and breakdown
 */
export function calculateCompatibility(
  user1Budget: BudgetRange,
  user1Lifestyle: LifestylePreferences,
  user2Budget: BudgetRange,
  user2Lifestyle: LifestylePreferences,
  distanceMiles: number,
  mlAdjustment?: number
): CompatibilityResult {
  const budgetScore = calculateBudgetScore(user1Budget, user2Budget);
  const lifestyleScore = calculateLifestyleScore(user1Lifestyle, user2Lifestyle);
  const locationScore = calculateLocationScore(distanceMiles);

  let overallScore = calculateWeightedScore(budgetScore, lifestyleScore, locationScore);

  // Apply ML adjustment if provided
  if (mlAdjustment !== undefined) {
    overallScore = applyMLAdjustment(overallScore, mlAdjustment);
  }

  return {
    score: overallScore,
    breakdown: {
      budget: Math.round(budgetScore),
      lifestyle: Math.round(lifestyleScore),
      location: Math.round(locationScore),
    },
  };
}

/**
 * Apply ML adjustment to static compatibility score
 * ML prediction is used to adjust the score by up to ±10%
 * @param staticScore The static compatibility score (0-100)
 * @param mlProbability The ML prediction probability (0-1)
 * @returns Adjusted score (0-100)
 */
export function applyMLAdjustment(staticScore: number, mlProbability: number): number {
  // Map ML probability (0-1) to adjustment (-10 to +10)
  // 0.5 = no adjustment, 0 = -10%, 1 = +10%
  const adjustment = (mlProbability - 0.5) * 20;

  // Apply adjustment
  const adjustedScore = staticScore + adjustment;

  // Clamp to 0-100 range
  return Math.round(Math.max(0, Math.min(100, adjustedScore)));
}
