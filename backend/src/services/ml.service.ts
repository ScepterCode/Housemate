/**
 * Machine Learning Service
 * Handles ML model predictions for compatibility scoring
 */

import { spawn } from 'child_process';
import path from 'path';
import {
  cacheGet,
  cacheSet,
  cacheDeletePattern,
  CacheKeys,
  CacheTTL,
} from '../utils/cache';
import { analyticsService } from './analytics.service';

export interface MLFeatures {
  budget_overlap_ratio: number;
  budget_midpoint_diff: number;
  smoking_match: number;
  pets_match: number;
  sleep_habits_match: number;
  distance_miles: number;
  age_difference: number;
  same_university: number;
  same_industry: number;
  user1_verification_level: number;
  user2_verification_level: number;
}

export interface MLPrediction {
  probability: number;
  cached: boolean;
}

/**
 * Get ML prediction for compatibility
 * Uses Python subprocess to load model and make prediction
 * Results are cached in Redis for 24 hours
 */
export async function getMLPrediction(
  user1Id: string,
  user2Id: string,
  features: MLFeatures
): Promise<MLPrediction> {
  const startTime = Date.now();
  const cacheKey = CacheKeys.mlPrediction(user1Id, user2Id);

  try {
    // Check cache first
    const cached = await cacheGet<number>(cacheKey);
    if (cached !== null) {
      return {
        probability: cached,
        cached: true,
      };
    }

    // Make prediction using Python script
    const probability = await callMLModel(features);
    const latency = Date.now() - startTime;

    // Cache result for 24 hours
    await cacheSet(cacheKey, probability, { ttl: CacheTTL.DAY });

    // Log ML metrics
    await analyticsService.logMLMetrics({
      modelName: 'compatibility_model',
      inputFeatures: features,
      prediction: probability,
      latency,
      timestamp: new Date(),
    });

    return {
      probability,
      cached: false,
    };
  } catch (error) {
    const latency = Date.now() - startTime;
    console.error('ML prediction error:', error);
    
    // Log error metrics
    await analyticsService.logMLMetrics({
      modelName: 'compatibility_model',
      inputFeatures: features,
      prediction: 0.5,
      latency,
      timestamp: new Date(),
    });

    // Return neutral prediction on error (0.5 = no adjustment)
    return {
      probability: 0.5,
      cached: false,
    };
  }
}

/**
 * Call Python ML model for prediction
 * Spawns a Python process to load the model and make a prediction
 */
async function callMLModel(features: MLFeatures): Promise<number> {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(__dirname, '../../ml/predict.py');

    // Spawn Python process
    const python = spawn('python', [scriptPath, JSON.stringify(features)]);

    let output = '';
    let errorOutput = '';

    python.stdout.on('data', (data) => {
      output += data.toString();
    });

    python.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    python.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`Python script failed: ${errorOutput}`));
        return;
      }

      try {
        const result = JSON.parse(output.trim());
        resolve(result.probability);
      } catch (error) {
        reject(new Error(`Failed to parse ML output: ${output}`));
      }
    });

    python.on('error', (error) => {
      reject(new Error(`Failed to spawn Python process: ${error.message}`));
    });
  });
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

/**
 * Invalidate ML prediction cache for a user
 * Should be called when user profile is updated
 */
export async function invalidateMLCache(userId: string): Promise<void> {
  try {
    // Find all cache keys containing this user ID
    const pattern = `ml:prediction:*${userId}*`;
    const deletedCount = await cacheDeletePattern(pattern);
    
    if (deletedCount > 0) {
      console.log(`Invalidated ${deletedCount} ML cache entries for user ${userId}`);
    }
  } catch (error) {
    console.error('Error invalidating ML cache:', error);
  }
}

/**
 * Prepare ML features from user data
 * Converts user profile data into the feature format expected by the ML model
 */
export function prepareMLFeatures(
  user1: any,
  user2: any,
  distanceMiles: number
): MLFeatures {
  // Calculate budget overlap ratio
  const overlapStart = Math.max(user1.budget_min, user2.budget_min);
  const overlapEnd = Math.min(user1.budget_max, user2.budget_max);
  const overlap = Math.max(0, overlapEnd - overlapStart);
  const user1Range = user1.budget_max - user1.budget_min;
  const user2Range = user2.budget_max - user2.budget_min;
  const avgRange = (user1Range + user2Range) / 2;
  const budget_overlap_ratio = avgRange > 0 ? overlap / avgRange : 0;

  // Calculate budget midpoint difference
  const user1Midpoint = (user1.budget_min + user1.budget_max) / 2;
  const user2Midpoint = (user2.budget_min + user2.budget_max) / 2;
  const budget_midpoint_diff = Math.abs(user1Midpoint - user2Midpoint);

  // Lifestyle matches
  const smoking_match = user1.smoking === user2.smoking ? 1 : 0;
  const pets_match = user1.pets_allowed === user2.pets_allowed ? 1 : 0;
  const sleep_habits_match =
    user1.sleep_habits === user2.sleep_habits ||
    user1.sleep_habits === 'flexible' ||
    user2.sleep_habits === 'flexible'
      ? 1
      : 0;

  // Age difference
  const age_difference = Math.abs(user1.age - user2.age);

  // Role-specific matches
  const same_university =
    user1.university && user2.university && user1.university === user2.university ? 1 : 0;
  const same_industry =
    user1.industry && user2.industry && user1.industry === user2.industry ? 1 : 0;

  // Verification levels (map to numeric)
  const verificationMap: Record<string, number> = {
    none: 0,
    basic: 1,
    premium: 2,
  };
  const user1_verification_level = verificationMap[user1.verification_level || 'none'] || 0;
  const user2_verification_level = verificationMap[user2.verification_level || 'none'] || 0;

  return {
    budget_overlap_ratio,
    budget_midpoint_diff,
    smoking_match,
    pets_match,
    sleep_habits_match,
    distance_miles: distanceMiles,
    age_difference,
    same_university,
    same_industry,
    user1_verification_level,
    user2_verification_level,
  };
}
