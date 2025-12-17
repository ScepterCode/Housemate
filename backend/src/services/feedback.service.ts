import pool from '../config/database';
import { FeedbackSubmission, Feedback } from '../types/feedback.types';
import logger from '../config/logger';

class FeedbackService {
  /**
   * Submit user feedback
   */
  async submitFeedback(feedback: FeedbackSubmission): Promise<Feedback> {
    try {
      const query = `
        INSERT INTO feedback (user_id, feedback_type, rating, comment, metadata)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING 
          feedback_id as "feedbackId",
          user_id as "userId",
          feedback_type as "feedbackType",
          rating,
          comment,
          metadata,
          created_at as "createdAt"
      `;

      const values = [
        feedback.userId,
        feedback.feedbackType,
        feedback.rating,
        feedback.comment || null,
        JSON.stringify(feedback.metadata || {}),
      ];

      const result = await pool.query(query, values);

      logger.info('Feedback submitted', {
        feedbackId: result.rows[0].feedbackId,
        userId: feedback.userId,
        type: feedback.feedbackType,
        rating: feedback.rating,
      });

      return result.rows[0];
    } catch (error) {
      logger.error('Error submitting feedback', { error, feedback });
      throw new Error('Failed to submit feedback');
    }
  }

  /**
   * Get feedback by user
   */
  async getFeedbackByUser(userId: string, limit: number = 50): Promise<Feedback[]> {
    try {
      const query = `
        SELECT 
          feedback_id as "feedbackId",
          user_id as "userId",
          feedback_type as "feedbackType",
          rating,
          comment,
          metadata,
          created_at as "createdAt"
        FROM feedback
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT $2
      `;

      const result = await pool.query(query, [userId, limit]);
      return result.rows;
    } catch (error) {
      logger.error('Error fetching user feedback', { error, userId });
      throw new Error('Failed to fetch feedback');
    }
  }

  /**
   * Get feedback by type
   */
  async getFeedbackByType(
    feedbackType: string,
    limit: number = 100
  ): Promise<Feedback[]> {
    try {
      const query = `
        SELECT 
          feedback_id as "feedbackId",
          user_id as "userId",
          feedback_type as "feedbackType",
          rating,
          comment,
          metadata,
          created_at as "createdAt"
        FROM feedback
        WHERE feedback_type = $1
        ORDER BY created_at DESC
        LIMIT $2
      `;

      const result = await pool.query(query, [feedbackType, limit]);
      return result.rows;
    } catch (error) {
      logger.error('Error fetching feedback by type', { error, feedbackType });
      throw new Error('Failed to fetch feedback');
    }
  }

  /**
   * Get average rating by type
   */
  async getAverageRatingByType(feedbackType: string): Promise<number> {
    try {
      const query = `
        SELECT AVG(rating) as average_rating
        FROM feedback
        WHERE feedback_type = $1
      `;

      const result = await pool.query(query, [feedbackType]);
      return parseFloat(result.rows[0].average_rating) || 0;
    } catch (error) {
      logger.error('Error calculating average rating', { error, feedbackType });
      throw new Error('Failed to calculate average rating');
    }
  }

  /**
   * Get feedback statistics
   */
  async getFeedbackStatistics(): Promise<{
    totalFeedback: number;
    averageRating: number;
    ratingDistribution: { rating: number; count: number }[];
    typeDistribution: { type: string; count: number; averageRating: number }[];
  }> {
    try {
      // Get total count and average
      const totalQuery = `
        SELECT 
          COUNT(*) as total,
          AVG(rating) as average_rating
        FROM feedback
      `;
      const totalResult = await pool.query(totalQuery);

      // Get rating distribution
      const ratingQuery = `
        SELECT rating, COUNT(*) as count
        FROM feedback
        GROUP BY rating
        ORDER BY rating
      `;
      const ratingResult = await pool.query(ratingQuery);

      // Get type distribution
      const typeQuery = `
        SELECT 
          feedback_type as type,
          COUNT(*) as count,
          AVG(rating) as average_rating
        FROM feedback
        GROUP BY feedback_type
        ORDER BY count DESC
      `;
      const typeResult = await pool.query(typeQuery);

      return {
        totalFeedback: parseInt(totalResult.rows[0].total),
        averageRating: parseFloat(totalResult.rows[0].average_rating) || 0,
        ratingDistribution: ratingResult.rows.map((row) => ({
          rating: row.rating,
          count: parseInt(row.count),
        })),
        typeDistribution: typeResult.rows.map((row) => ({
          type: row.type,
          count: parseInt(row.count),
          averageRating: parseFloat(row.average_rating),
        })),
      };
    } catch (error) {
      logger.error('Error fetching feedback statistics', { error });
      throw new Error('Failed to fetch feedback statistics');
    }
  }
}

export default new FeedbackService();
