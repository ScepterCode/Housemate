import pool from '../config/database';
import { Profile, CreateProfileRequest, UpdateProfileRequest, ProfileResponse } from '../types/profile.types';
import { cacheDelete, cacheDeletePattern, CacheKeys } from '../utils/cache';
import { invalidateMLCache } from './ml.service';

export class ProfileService {
  /**
   * Create a new profile for a user
   */
  async createProfile(userId: string, profileData: CreateProfileRequest): Promise<ProfileResponse> {
    const {
      age,
      gender,
      pronouns,
      budget_min,
      budget_max,
      smoking,
      pets_allowed,
      sleep_habits,
      accessibility_needed,
      university,
      major,
      industry,
      workplace_location,
      bio
    } = profileData;

    // Check if profile already exists
    const existingProfile = await pool.query(
      'SELECT profile_id FROM profiles WHERE user_id = $1',
      [userId]
    );

    if (existingProfile.rows.length > 0) {
      throw new Error('Profile already exists for this user');
    }

    // Prepare workplace location for PostGIS
    let workplaceLocationSQL = null;
    if (workplace_location) {
      workplaceLocationSQL = `ST_SetSRID(ST_MakePoint(${workplace_location.longitude}, ${workplace_location.latitude}), 4326)`;
    }

    const query = `
      INSERT INTO profiles (
        user_id, age, gender, pronouns, budget_min, budget_max,
        smoking, pets_allowed, sleep_habits, accessibility_needed,
        university, major, industry, workplace_location, bio
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, ${workplaceLocationSQL || 'NULL'}, $14)
      RETURNING 
        profile_id,
        user_id,
        age,
        gender,
        pronouns,
        photo_url,
        budget_min,
        budget_max,
        smoking,
        pets_allowed,
        sleep_habits,
        accessibility_needed,
        university,
        major,
        industry,
        ST_Y(workplace_location::geometry) as workplace_latitude,
        ST_X(workplace_location::geometry) as workplace_longitude,
        bio,
        created_at,
        updated_at
    `;

    const values = [
      userId,
      age,
      gender || null,
      pronouns || null,
      budget_min,
      budget_max,
      smoking,
      pets_allowed,
      sleep_habits,
      accessibility_needed || false,
      university || null,
      major || null,
      industry || null,
      bio || null
    ];

    const result = await pool.query(query, values);
    const profile = result.rows[0];

    return this.formatProfileResponse(profile);
  }

  /**
   * Get profile by user ID
   */
  async getProfileByUserId(userId: string): Promise<ProfileResponse | null> {
    const query = `
      SELECT 
        profile_id,
        user_id,
        age,
        gender,
        pronouns,
        photo_url,
        budget_min,
        budget_max,
        smoking,
        pets_allowed,
        sleep_habits,
        accessibility_needed,
        university,
        major,
        industry,
        ST_Y(workplace_location::geometry) as workplace_latitude,
        ST_X(workplace_location::geometry) as workplace_longitude,
        bio,
        created_at,
        updated_at
      FROM profiles
      WHERE user_id = $1
    `;

    const result = await pool.query(query, [userId]);

    if (result.rows.length === 0) {
      return null;
    }

    return this.formatProfileResponse(result.rows[0]);
  }

  /**
   * Update profile
   */
  async updateProfile(userId: string, profileData: UpdateProfileRequest): Promise<ProfileResponse> {
    // Check if profile exists
    const existingProfile = await this.getProfileByUserId(userId);
    if (!existingProfile) {
      throw new Error('Profile not found');
    }

    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    // Build dynamic update query
    if (profileData.age !== undefined) {
      updates.push(`age = $${paramCount++}`);
      values.push(profileData.age);
    }
    if (profileData.gender !== undefined) {
      updates.push(`gender = $${paramCount++}`);
      values.push(profileData.gender || null);
    }
    if (profileData.pronouns !== undefined) {
      updates.push(`pronouns = $${paramCount++}`);
      values.push(profileData.pronouns || null);
    }
    if (profileData.budget_min !== undefined) {
      updates.push(`budget_min = $${paramCount++}`);
      values.push(profileData.budget_min);
    }
    if (profileData.budget_max !== undefined) {
      updates.push(`budget_max = $${paramCount++}`);
      values.push(profileData.budget_max);
    }
    if (profileData.smoking !== undefined) {
      updates.push(`smoking = $${paramCount++}`);
      values.push(profileData.smoking);
    }
    if (profileData.pets_allowed !== undefined) {
      updates.push(`pets_allowed = $${paramCount++}`);
      values.push(profileData.pets_allowed);
    }
    if (profileData.sleep_habits !== undefined) {
      updates.push(`sleep_habits = $${paramCount++}`);
      values.push(profileData.sleep_habits);
    }
    if (profileData.accessibility_needed !== undefined) {
      updates.push(`accessibility_needed = $${paramCount++}`);
      values.push(profileData.accessibility_needed);
    }
    if (profileData.university !== undefined) {
      updates.push(`university = $${paramCount++}`);
      values.push(profileData.university || null);
    }
    if (profileData.major !== undefined) {
      updates.push(`major = $${paramCount++}`);
      values.push(profileData.major || null);
    }
    if (profileData.industry !== undefined) {
      updates.push(`industry = $${paramCount++}`);
      values.push(profileData.industry || null);
    }
    if (profileData.workplace_location !== undefined) {
      if (profileData.workplace_location === null) {
        updates.push(`workplace_location = NULL`);
      } else {
        updates.push(`workplace_location = ST_SetSRID(ST_MakePoint($${paramCount++}, $${paramCount++}), 4326)`);
        values.push(profileData.workplace_location.longitude, profileData.workplace_location.latitude);
      }
    }
    if (profileData.bio !== undefined) {
      updates.push(`bio = $${paramCount++}`);
      values.push(profileData.bio || null);
    }

    // Always update the updated_at timestamp
    updates.push(`updated_at = CURRENT_TIMESTAMP`);

    values.push(userId);

    const query = `
      UPDATE profiles
      SET ${updates.join(', ')}
      WHERE user_id = $${paramCount}
      RETURNING 
        profile_id,
        user_id,
        age,
        gender,
        pronouns,
        photo_url,
        budget_min,
        budget_max,
        smoking,
        pets_allowed,
        sleep_habits,
        accessibility_needed,
        university,
        major,
        industry,
        ST_Y(workplace_location::geometry) as workplace_latitude,
        ST_X(workplace_location::geometry) as workplace_longitude,
        bio,
        created_at,
        updated_at
    `;

    const result = await pool.query(query, values);
    
    // Invalidate caches after profile update
    await this.invalidateProfileCaches(userId);
    
    return this.formatProfileResponse(result.rows[0]);
  }

  /**
   * Invalidate all caches related to a user profile
   */
  private async invalidateProfileCaches(userId: string): Promise<void> {
    try {
      // Invalidate profile cache
      await cacheDelete(CacheKeys.profile(userId));
      
      // Invalidate user cache
      await cacheDelete(CacheKeys.user(userId));
      
      // Invalidate suggested matches cache
      await cacheDelete(CacheKeys.matchSuggested(userId));
      
      // Invalidate match search caches for this user
      await cacheDeletePattern(`match:search:${userId}:*`);
      
      // Invalidate ML prediction caches involving this user
      await invalidateMLCache(userId);
      
      console.log(`Invalidated caches for user ${userId}`);
    } catch (error) {
      console.error('Error invalidating profile caches:', error);
      // Don't throw - cache invalidation failures shouldn't break the main flow
    }
  }

  /**
   * Verify student status
   */
  async verifyStudent(userId: string, eduEmail: string): Promise<{ success: boolean; message: string }> {
    // Validate .edu email
    if (!eduEmail.endsWith('.edu')) {
      throw new Error('Email must be a valid .edu email address');
    }

    // Check if user exists and is a student
    const userQuery = `
      SELECT user_id, role, email
      FROM users
      WHERE user_id = $1
    `;
    const userResult = await pool.query(userQuery, [userId]);

    if (userResult.rows.length === 0) {
      throw new Error('User not found');
    }

    const user = userResult.rows[0];

    if (user.role !== 'student') {
      throw new Error('Only students can verify with .edu email');
    }

    // Check if already verified
    const checkQuery = 'SELECT verified_student FROM users WHERE user_id = $1';
    const checkResult = await pool.query(checkQuery, [userId]);

    if (checkResult.rows[0]?.verified_student) {
      return {
        success: true,
        message: 'Student status already verified'
      };
    }

    // Generate verification token
    const jwt = require('jsonwebtoken');
    const verificationToken = jwt.sign(
      { userId, eduEmail, type: 'student_verification' },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    // Send verification email
    const emailUtils = await import('../utils/email');
    await emailUtils.sendStudentVerificationEmail(eduEmail, verificationToken);

    return {
      success: true,
      message: 'Verification email sent to your .edu address'
    };
  }

  /**
   * Confirm student verification
   */
  async confirmStudentVerification(token: string): Promise<{ success: boolean; message: string }> {
    try {
      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as {
        userId: string;
        eduEmail: string;
        type: string;
      };

      if (decoded.type !== 'student_verification') {
        throw new Error('Invalid verification token');
      }

      // Update user's verified_student status
      const query = `
        UPDATE users
        SET verified_student = true, updated_at = CURRENT_TIMESTAMP
        WHERE user_id = $1
        RETURNING user_id
      `;

      const result = await pool.query(query, [decoded.userId]);

      if (result.rows.length === 0) {
        throw new Error('User not found');
      }

      return {
        success: true,
        message: 'Student status verified successfully'
      };
    } catch (error: any) {
      if (error.name === 'TokenExpiredError') {
        throw new Error('Verification token has expired');
      }
      throw new Error('Invalid verification token');
    }
  }

  /**
   * Update profile photo
   */
  async updateProfilePhoto(userId: string, photoUrl: string): Promise<ProfileResponse> {
    const query = `
      UPDATE profiles
      SET photo_url = $1, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $2
      RETURNING 
        profile_id,
        user_id,
        age,
        gender,
        pronouns,
        photo_url,
        budget_min,
        budget_max,
        smoking,
        pets_allowed,
        sleep_habits,
        accessibility_needed,
        university,
        major,
        industry,
        ST_Y(workplace_location::geometry) as workplace_latitude,
        ST_X(workplace_location::geometry) as workplace_longitude,
        bio,
        created_at,
        updated_at
    `;

    const result = await pool.query(query, [photoUrl, userId]);

    if (result.rows.length === 0) {
      throw new Error('Profile not found');
    }

    // Invalidate caches after photo update
    await this.invalidateProfileCaches(userId);

    return this.formatProfileResponse(result.rows[0]);
  }

  /**
   * Format profile response
   */
  private formatProfileResponse(profile: any): ProfileResponse {
    const response: ProfileResponse = {
      profile_id: profile.profile_id,
      user_id: profile.user_id,
      age: profile.age,
      gender: profile.gender,
      pronouns: profile.pronouns,
      photo_url: profile.photo_url,
      budget_min: profile.budget_min,
      budget_max: profile.budget_max,
      smoking: profile.smoking,
      pets_allowed: profile.pets_allowed,
      sleep_habits: profile.sleep_habits,
      accessibility_needed: profile.accessibility_needed,
      university: profile.university,
      major: profile.major,
      industry: profile.industry,
      bio: profile.bio,
      created_at: profile.created_at,
      updated_at: profile.updated_at
    };

    // Add workplace location if it exists
    if (profile.workplace_latitude && profile.workplace_longitude) {
      response.workplace_location = {
        latitude: parseFloat(profile.workplace_latitude),
        longitude: parseFloat(profile.workplace_longitude)
      };
    }

    return response;
  }
}

export default new ProfileService();
