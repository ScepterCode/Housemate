import { query } from '../config/database';
import {
  MatchSearchFilters,
  MatchResult,
  MatchSearchResponse,
  SuggestedMatchesResponse,
} from '../types/match.types';
import { calculateCompatibility } from '../utils/compatibility';
import { getMLPrediction, prepareMLFeatures } from './ml.service';
import {
  cacheGet,
  cacheSet,
  cacheDelete,
  CacheKeys,
  CacheTTL,
} from '../utils/cache';
import { analyticsService } from './analytics.service';
import crypto from 'crypto';

/**
 * Calculate distance between two points using Haversine formula
 * @param lat1 Latitude of point 1
 * @param lon1 Longitude of point 1
 * @param lat2 Latitude of point 2
 * @param lon2 Longitude of point 2
 * @returns Distance in miles
 */
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 3959; // Earth's radius in miles
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Search for compatible roommates based on filters
 */
export async function searchMatches(
  currentUserId: string,
  filters: MatchSearchFilters
): Promise<MatchSearchResponse> {
  // Create a hash of the filters for cache key
  const filtersHash = crypto
    .createHash('md5')
    .update(JSON.stringify(filters))
    .digest('hex');
  
  // Check cache first
  const cacheKey = CacheKeys.matchSearch(currentUserId, filtersHash);
  const cached = await cacheGet<MatchSearchResponse>(cacheKey);
  
  if (cached) {
    return cached;
  }
  
  const page = filters.page || 1;
  const limit = filters.limit || 20;
  const offset = (page - 1) * limit;
  const radius = filters.radius || 5;

  // Build the WHERE clause dynamically
  const conditions: string[] = ['u.user_id != $1', 'u.is_active = true'];
  const params: any[] = [currentUserId];
  let paramIndex = 2;

  // Budget filter
  if (filters.budgetMin !== undefined) {
    conditions.push(`p.budget_max >= $${paramIndex}`);
    params.push(filters.budgetMin);
    paramIndex++;
  }

  if (filters.budgetMax !== undefined) {
    conditions.push(`p.budget_min <= $${paramIndex}`);
    params.push(filters.budgetMax);
    paramIndex++;
  }

  // Lifestyle filters
  if (filters.smoking !== undefined) {
    conditions.push(`p.smoking = $${paramIndex}`);
    params.push(filters.smoking);
    paramIndex++;
  }

  if (filters.pets !== undefined) {
    conditions.push(`p.pets_allowed = $${paramIndex}`);
    params.push(filters.pets);
    paramIndex++;
  }

  if (filters.sleepHabits) {
    conditions.push(
      `(p.sleep_habits = $${paramIndex} OR p.sleep_habits = 'flexible')`
    );
    params.push(filters.sleepHabits);
    paramIndex++;
  }

  // University filter
  if (filters.university) {
    conditions.push(`p.university = $${paramIndex}`);
    params.push(filters.university);
    paramIndex++;
  }

  // Industry filter
  if (filters.industry) {
    conditions.push(`p.industry = $${paramIndex}`);
    params.push(filters.industry);
    paramIndex++;
  }

  // Get current user's profile for compatibility calculation
  const currentUserResult = await query(
    `SELECT p.*, u.name, u.verified_student,
            ST_X(p.workplace_location::geometry) as workplace_lon,
            ST_Y(p.workplace_location::geometry) as workplace_lat
     FROM profiles p
     JOIN users u ON p.user_id = u.user_id
     WHERE p.user_id = $1`,
    [currentUserId]
  );

  if (currentUserResult.rows.length === 0) {
    throw new Error('Current user profile not found');
  }

  const currentUser = currentUserResult.rows[0];

  // Query for potential matches
  const searchQuery = `
    SELECT 
      u.user_id,
      u.name,
      u.verified_student,
      p.age,
      p.photo_url,
      p.budget_min,
      p.budget_max,
      p.smoking,
      p.pets_allowed,
      p.sleep_habits,
      p.university,
      p.major,
      p.industry,
      ST_X(p.workplace_location::geometry) as workplace_lon,
      ST_Y(p.workplace_location::geometry) as workplace_lat
    FROM users u
    JOIN profiles p ON u.user_id = p.user_id
    WHERE ${conditions.join(' AND ')}
    ORDER BY p.created_at DESC
    LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
  `;

  params.push(limit, offset);

  const result = await query(searchQuery, params);

  // Get total count for pagination
  const countQuery = `
    SELECT COUNT(*) as total
    FROM users u
    JOIN profiles p ON u.user_id = p.user_id
    WHERE ${conditions.join(' AND ')}
  `;
  const countResult = await query(countQuery, params.slice(0, paramIndex - 2));
  const total = parseInt(countResult.rows[0].total, 10);

  // Calculate compatibility scores for each match
  const matches: MatchResult[] = result.rows.map((row: any) => {
    // Calculate distance if both users have location data
    let distance = 0;
    if (
      currentUser.workplace_lat &&
      currentUser.workplace_lon &&
      row.workplace_lat &&
      row.workplace_lon
    ) {
      distance = calculateDistance(
        currentUser.workplace_lat,
        currentUser.workplace_lon,
        row.workplace_lat,
        row.workplace_lon
      );
    } else if (filters.location && row.workplace_lat && row.workplace_lon) {
      distance = calculateDistance(
        filters.location.latitude,
        filters.location.longitude,
        row.workplace_lat,
        row.workplace_lon
      );
    }

    // Filter by radius if specified
    if (radius && distance > radius) {
      return null;
    }

    // Calculate compatibility (without ML for now, will be added async)
    const compatibility = calculateCompatibility(
      {
        budget_min: currentUser.budget_min,
        budget_max: currentUser.budget_max,
      },
      {
        smoking: currentUser.smoking,
        pets_allowed: currentUser.pets_allowed,
        sleep_habits: currentUser.sleep_habits,
      },
      {
        budget_min: row.budget_min,
        budget_max: row.budget_max,
      },
      {
        smoking: row.smoking,
        pets_allowed: row.pets_allowed,
        sleep_habits: row.sleep_habits,
      },
      distance
    );

    return {
      userId: row.user_id,
      name: row.name,
      age: row.age,
      photo: row.photo_url,
      compatibilityScore: compatibility.score,
      budget: {
        min: row.budget_min,
        max: row.budget_max,
      },
      lifestyle: {
        smoking: row.smoking,
        pets: row.pets_allowed,
        sleepHabits: row.sleep_habits,
      },
      university: row.university,
      major: row.major,
      industry: row.industry,
      verifiedStudent: row.verified_student,
      distance: distance > 0 ? distance : undefined,
      breakdown: compatibility.breakdown,
      currentUserData: currentUser, // Store for ML prediction
      matchUserData: row, // Store for ML prediction
      calculatedDistance: distance, // Store for ML prediction
    };
  }).filter((match: MatchResult | null): match is MatchResult => match !== null);

  // Apply ML predictions to adjust compatibility scores
  const matchesWithML = await Promise.all(
    matches.map(async (match: any) => {
      try {
        // Prepare ML features
        const mlFeatures = prepareMLFeatures(
          match.currentUserData,
          match.matchUserData,
          match.calculatedDistance
        );

        // Get ML prediction
        const mlPrediction = await getMLPrediction(
          currentUserId,
          match.userId,
          mlFeatures
        );

        // Recalculate compatibility with ML adjustment
        const adjustedCompatibility = calculateCompatibility(
          {
            budget_min: match.currentUserData.budget_min,
            budget_max: match.currentUserData.budget_max,
          },
          {
            smoking: match.currentUserData.smoking,
            pets_allowed: match.currentUserData.pets_allowed,
            sleep_habits: match.currentUserData.sleep_habits,
          },
          {
            budget_min: match.matchUserData.budget_min,
            budget_max: match.matchUserData.budget_max,
          },
          {
            smoking: match.matchUserData.smoking,
            pets_allowed: match.matchUserData.pets_allowed,
            sleep_habits: match.matchUserData.sleep_habits,
          },
          match.calculatedDistance,
          mlPrediction.probability
        );

        // Remove temporary data and update score
        delete match.currentUserData;
        delete match.matchUserData;
        delete match.calculatedDistance;
        match.compatibilityScore = adjustedCompatibility.score;

        return match;
      } catch (error) {
        console.error('Error applying ML prediction:', error);
        // Remove temporary data
        delete match.currentUserData;
        delete match.matchUserData;
        delete match.calculatedDistance;
        return match;
      }
    })
  );

  const response: MatchSearchResponse = {
    matches: matchesWithML,
    total,
    page,
    limit,
  };
  
  // Cache the results for 30 minutes
  await cacheSet(cacheKey, response, { ttl: CacheTTL.MEDIUM });
  
  // Track search analytics
  await analyticsService.trackSearch(
    currentUserId,
    'roommate',
    filters,
    matchesWithML.length
  );
  
  return response;
}

/**
 * Get suggested matches for a user
 * Returns top 3-5 matches based on compatibility score
 * Results are cached in Redis for 24 hours
 */
export async function getSuggestedMatches(
  currentUserId: string
): Promise<SuggestedMatchesResponse> {
  // Check cache first
  const cacheKey = CacheKeys.matchSuggested(currentUserId);
  const cached = await cacheGet<SuggestedMatchesResponse>(cacheKey);

  if (cached) {
    return cached;
  }

  // Get current user's profile
  const currentUserResult = await query(
    `SELECT p.*, u.name, u.verified_student, u.role,
            ST_X(p.workplace_location::geometry) as workplace_lon,
            ST_Y(p.workplace_location::geometry) as workplace_lat
     FROM profiles p
     JOIN users u ON p.user_id = u.user_id
     WHERE p.user_id = $1`,
    [currentUserId]
  );

  if (currentUserResult.rows.length === 0) {
    throw new Error('Current user profile not found');
  }

  const currentUser = currentUserResult.rows[0];

  // Build query to find potential matches
  // Prioritize users with similar role (student/professional)
  const matchQuery = `
    SELECT 
      u.user_id,
      u.name,
      u.verified_student,
      u.role,
      p.age,
      p.photo_url,
      p.budget_min,
      p.budget_max,
      p.smoking,
      p.pets_allowed,
      p.sleep_habits,
      p.university,
      p.major,
      p.industry,
      ST_X(p.workplace_location::geometry) as workplace_lon,
      ST_Y(p.workplace_location::geometry) as workplace_lat
    FROM users u
    JOIN profiles p ON u.user_id = p.user_id
    WHERE u.user_id != $1
      AND u.is_active = true
      AND p.budget_min IS NOT NULL
      AND p.budget_max IS NOT NULL
    ORDER BY 
      CASE WHEN u.role = $2 THEN 0 ELSE 1 END,
      p.created_at DESC
    LIMIT 20
  `;

  const result = await query(matchQuery, [currentUserId, currentUser.role]);

  // Calculate compatibility scores for all potential matches
  const matchesWithScores = result.rows.map((row: any) => {
    // Calculate distance if both users have location data
    let distance = 0;
    if (
      currentUser.workplace_lat &&
      currentUser.workplace_lon &&
      row.workplace_lat &&
      row.workplace_lon
    ) {
      distance = calculateDistance(
        currentUser.workplace_lat,
        currentUser.workplace_lon,
        row.workplace_lat,
        row.workplace_lon
      );
    }

    // Calculate compatibility
    const compatibility = calculateCompatibility(
      {
        budget_min: currentUser.budget_min,
        budget_max: currentUser.budget_max,
      },
      {
        smoking: currentUser.smoking,
        pets_allowed: currentUser.pets_allowed,
        sleep_habits: currentUser.sleep_habits,
      },
      {
        budget_min: row.budget_min,
        budget_max: row.budget_max,
      },
      {
        smoking: row.smoking,
        pets_allowed: row.pets_allowed,
        sleep_habits: row.sleep_habits,
      },
      distance
    );

    return {
      userId: row.user_id,
      name: row.name,
      age: row.age,
      photo: row.photo_url,
      compatibilityScore: compatibility.score,
      budget: {
        min: row.budget_min,
        max: row.budget_max,
      },
      lifestyle: {
        smoking: row.smoking,
        pets: row.pets_allowed,
        sleepHabits: row.sleep_habits,
      },
      university: row.university,
      major: row.major,
      industry: row.industry,
      verifiedStudent: row.verified_student,
      distance: distance > 0 ? distance : undefined,
      breakdown: compatibility.breakdown,
    };
  });

  // Apply ML predictions to adjust compatibility scores
  const matchesWithML = await Promise.all(
    matchesWithScores.map(async (match: any) => {
      try {
        // Find the original row data
        const matchRow = result.rows.find((r: any) => r.user_id === match.userId);
        if (!matchRow) return match;

        // Calculate distance
        let distance = 0;
        if (
          currentUser.workplace_lat &&
          currentUser.workplace_lon &&
          matchRow.workplace_lat &&
          matchRow.workplace_lon
        ) {
          distance = calculateDistance(
            currentUser.workplace_lat,
            currentUser.workplace_lon,
            matchRow.workplace_lat,
            matchRow.workplace_lon
          );
        }

        // Prepare ML features
        const mlFeatures = prepareMLFeatures(currentUser, matchRow, distance);

        // Get ML prediction
        const mlPrediction = await getMLPrediction(
          currentUserId,
          match.userId,
          mlFeatures
        );

        // Recalculate compatibility with ML adjustment
        const adjustedCompatibility = calculateCompatibility(
          {
            budget_min: currentUser.budget_min,
            budget_max: currentUser.budget_max,
          },
          {
            smoking: currentUser.smoking,
            pets_allowed: currentUser.pets_allowed,
            sleep_habits: currentUser.sleep_habits,
          },
          {
            budget_min: matchRow.budget_min,
            budget_max: matchRow.budget_max,
          },
          {
            smoking: matchRow.smoking,
            pets_allowed: matchRow.pets_allowed,
            sleep_habits: matchRow.sleep_habits,
          },
          distance,
          mlPrediction.probability
        );

        match.compatibilityScore = adjustedCompatibility.score;
        return match;
      } catch (error) {
        console.error('Error applying ML prediction:', error);
        return match;
      }
    })
  );

  // Sort by compatibility score and take top 3-5
  matchesWithML.sort((a: MatchResult, b: MatchResult) => b.compatibilityScore - a.compatibilityScore);
  const topMatches = matchesWithML.slice(0, 5);

  const response: SuggestedMatchesResponse = {
    matches: topMatches,
    total: topMatches.length,
  };

  // Cache the results for 24 hours
  await cacheSet(cacheKey, response, { ttl: CacheTTL.DAY });

  return response;
}

/**
 * Log a match interaction for ML training
 * @param userId The user performing the action
 * @param matchUserId The user being interacted with
 * @param action The type of interaction
 * @param compatibilityScore Optional compatibility score at time of interaction
 */
export async function logMatchInteraction(
  userId: string,
  matchUserId: string,
  action: 'viewed' | 'accepted' | 'rejected' | 'messaged',
  compatibilityScore?: number
): Promise<void> {
  try {
    await query(
      `INSERT INTO match_interactions (user_id, match_user_id, action, compatibility_score)
       VALUES ($1, $2, $3, $4)`,
      [userId, matchUserId, action, compatibilityScore || null]
    );

    console.log(`Logged ${action} interaction: ${userId} -> ${matchUserId}`);
  } catch (error) {
    console.error('Error logging match interaction:', error);
    // Don't throw error - logging failures shouldn't break the main flow
  }
}

/**
 * Accept a match
 * Logs the interaction for ML training
 */
export async function acceptMatch(
  userId: string,
  matchUserId: string
): Promise<{ success: boolean; message: string }> {
  try {
    // Verify both users exist
    const userCheck = await query(
      'SELECT user_id FROM users WHERE user_id IN ($1, $2)',
      [userId, matchUserId]
    );

    if (userCheck.rows.length !== 2) {
      throw new Error('One or both users not found');
    }

    // Calculate current compatibility score
    const currentUserResult = await query(
      `SELECT p.*, u.name, u.verified_student,
              ST_X(p.workplace_location::geometry) as workplace_lon,
              ST_Y(p.workplace_location::geometry) as workplace_lat
       FROM profiles p
       JOIN users u ON p.user_id = u.user_id
       WHERE p.user_id = $1`,
      [userId]
    );

    const matchUserResult = await query(
      `SELECT p.*, u.name, u.verified_student,
              ST_X(p.workplace_location::geometry) as workplace_lon,
              ST_Y(p.workplace_location::geometry) as workplace_lat
       FROM profiles p
       JOIN users u ON p.user_id = u.user_id
       WHERE p.user_id = $1`,
      [matchUserId]
    );

    let compatibilityScore: number | undefined;

    if (currentUserResult.rows.length > 0 && matchUserResult.rows.length > 0) {
      const currentUser = currentUserResult.rows[0];
      const matchUser = matchUserResult.rows[0];

      // Calculate distance
      let distance = 0;
      if (
        currentUser.workplace_lat &&
        currentUser.workplace_lon &&
        matchUser.workplace_lat &&
        matchUser.workplace_lon
      ) {
        distance = calculateDistance(
          currentUser.workplace_lat,
          currentUser.workplace_lon,
          matchUser.workplace_lat,
          matchUser.workplace_lon
        );
      }

      // Calculate compatibility
      const compatibility = calculateCompatibility(
        {
          budget_min: currentUser.budget_min,
          budget_max: currentUser.budget_max,
        },
        {
          smoking: currentUser.smoking,
          pets_allowed: currentUser.pets_allowed,
          sleep_habits: currentUser.sleep_habits,
        },
        {
          budget_min: matchUser.budget_min,
          budget_max: matchUser.budget_max,
        },
        {
          smoking: matchUser.smoking,
          pets_allowed: matchUser.pets_allowed,
          sleep_habits: matchUser.sleep_habits,
        },
        distance
      );

      compatibilityScore = compatibility.score;
    }

    // Log the interaction
    await logMatchInteraction(userId, matchUserId, 'accepted', compatibilityScore);

    return {
      success: true,
      message: 'Match accepted successfully',
    };
  } catch (error: any) {
    console.error('Error accepting match:', error);
    throw new Error(error.message || 'Failed to accept match');
  }
}

/**
 * Reject a match
 * Logs the interaction for ML training
 */
export async function rejectMatch(
  userId: string,
  matchUserId: string
): Promise<{ success: boolean; message: string }> {
  try {
    // Verify both users exist
    const userCheck = await query(
      'SELECT user_id FROM users WHERE user_id IN ($1, $2)',
      [userId, matchUserId]
    );

    if (userCheck.rows.length !== 2) {
      throw new Error('One or both users not found');
    }

    // Calculate current compatibility score
    const currentUserResult = await query(
      `SELECT p.*, u.name, u.verified_student,
              ST_X(p.workplace_location::geometry) as workplace_lon,
              ST_Y(p.workplace_location::geometry) as workplace_lat
       FROM profiles p
       JOIN users u ON p.user_id = u.user_id
       WHERE p.user_id = $1`,
      [userId]
    );

    const matchUserResult = await query(
      `SELECT p.*, u.name, u.verified_student,
              ST_X(p.workplace_location::geometry) as workplace_lon,
              ST_Y(p.workplace_location::geometry) as workplace_lat
       FROM profiles p
       JOIN users u ON p.user_id = u.user_id
       WHERE p.user_id = $1`,
      [matchUserId]
    );

    let compatibilityScore: number | undefined;

    if (currentUserResult.rows.length > 0 && matchUserResult.rows.length > 0) {
      const currentUser = currentUserResult.rows[0];
      const matchUser = matchUserResult.rows[0];

      // Calculate distance
      let distance = 0;
      if (
        currentUser.workplace_lat &&
        currentUser.workplace_lon &&
        matchUser.workplace_lat &&
        matchUser.workplace_lon
      ) {
        distance = calculateDistance(
          currentUser.workplace_lat,
          currentUser.workplace_lon,
          matchUser.workplace_lat,
          matchUser.workplace_lon
        );
      }

      // Calculate compatibility
      const compatibility = calculateCompatibility(
        {
          budget_min: currentUser.budget_min,
          budget_max: currentUser.budget_max,
        },
        {
          smoking: currentUser.smoking,
          pets_allowed: currentUser.pets_allowed,
          sleep_habits: currentUser.sleep_habits,
        },
        {
          budget_min: matchUser.budget_min,
          budget_max: matchUser.budget_max,
        },
        {
          smoking: matchUser.smoking,
          pets_allowed: matchUser.pets_allowed,
          sleep_habits: matchUser.sleep_habits,
        },
        distance
      );

      compatibilityScore = compatibility.score;
    }

    // Log the interaction
    await logMatchInteraction(userId, matchUserId, 'rejected', compatibilityScore);

    return {
      success: true,
      message: 'Match rejected successfully',
    };
  } catch (error: any) {
    console.error('Error rejecting match:', error);
    throw new Error(error.message || 'Failed to reject match');
  }
}
