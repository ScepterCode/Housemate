import pool from '../config/database';
import { uploadToS3, getS3Url } from './upload.service';
import { sendEmail } from '../utils/email';
import { IDVerificationRequest, Report, FlaggedListing } from '../types/moderation.types';

export class ModerationService {
  // ID Verification Methods
  async submitIdVerification(
    userId: string,
    documentBuffer: Buffer,
    documentType: 'passport' | 'drivers_license' | 'national_id',
    mimeType: string
  ): Promise<IDVerificationRequest> {
    // Upload encrypted document to S3
    const fileName = `id-verification/${userId}/${Date.now()}.${mimeType.split('/')[1]}`;
    const documentUrl = await uploadToS3(documentBuffer, fileName, mimeType, true); // encrypted

    // Create verification request in database
    const result = await pool.query(
      `INSERT INTO id_verification_requests 
       (user_id, document_url, document_type, status, submitted_at)
       VALUES ($1, $2, $3, 'pending', NOW())
       RETURNING *`,
      [userId, documentUrl, documentType]
    );

    // Notify moderators
    await this.notifyModeratorsOfNewVerification(userId);

    return this.mapToIDVerificationRequest(result.rows[0]);
  }

  async getVerificationRequest(userId: string): Promise<IDVerificationRequest | null> {
    const result = await pool.query(
      'SELECT * FROM id_verification_requests WHERE user_id = $1 ORDER BY submitted_at DESC LIMIT 1',
      [userId]
    );

    if (result.rows.length === 0) return null;
    return this.mapToIDVerificationRequest(result.rows[0]);
  }

  async getPendingVerifications(): Promise<IDVerificationRequest[]> {
    const result = await pool.query(
      `SELECT * FROM id_verification_requests 
       WHERE status = 'pending' 
       ORDER BY submitted_at ASC`
    );

    return result.rows.map(row => this.mapToIDVerificationRequest(row));
  }

  async approveIdVerification(userId: string, reviewerId: string): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Update verification request
      await client.query(
        `UPDATE id_verification_requests 
         SET status = 'approved', reviewed_at = NOW(), reviewed_by = $1
         WHERE user_id = $2 AND status = 'pending'`,
        [reviewerId, userId]
      );

      // Update user verification level to premium
      await client.query(
        `UPDATE users 
         SET verification_level = 'premium'
         WHERE user_id = $1`,
        [userId]
      );

      await client.query('COMMIT');

      // Send notification email to user
      const userResult = await pool.query('SELECT email, name FROM users WHERE user_id = $1', [userId]);
      if (userResult.rows.length > 0) {
        const { email, name } = userResult.rows[0];
        await sendEmail(
          email,
          'ID Verification Approved',
          `Hi ${name},\n\nYour ID verification has been approved! You now have a "Trusted User" badge on your profile.\n\nBest regards,\nHousemate Team`
        );
      }
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async rejectIdVerification(userId: string, reviewerId: string, reason: string): Promise<void> {
    await pool.query(
      `UPDATE id_verification_requests 
       SET status = 'rejected', reviewed_at = NOW(), reviewed_by = $1, rejection_reason = $2
       WHERE user_id = $3 AND status = 'pending'`,
      [reviewerId, reason, userId]
    );

    // Send notification email to user
    const userResult = await pool.query('SELECT email, name FROM users WHERE user_id = $1', [userId]);
    if (userResult.rows.length > 0) {
      const { email, name } = userResult.rows[0];
      await sendEmail(
        email,
        'ID Verification Update',
        `Hi ${name},\n\nUnfortunately, we were unable to verify your ID. Reason: ${reason}\n\nPlease submit a clearer photo of your ID if you'd like to try again.\n\nBest regards,\nHousemate Team`
      );
    }
  }

  // Listing Moderation Methods
  async flagSuspiciousListing(listingId: string): Promise<string[]> {
    const flags: string[] = [];

    // Get listing details
    const listingResult = await pool.query(
      `SELECT l.*, 
              (SELECT COUNT(*) FROM listing_photos WHERE listing_id = l.listing_id) as photo_count,
              ST_Y(l.location::geometry) as latitude,
              ST_X(l.location::geometry) as longitude
       FROM listings l
       WHERE l.listing_id = $1`,
      [listingId]
    );

    if (listingResult.rows.length === 0) {
      throw new Error('Listing not found');
    }

    const listing = listingResult.rows[0];

    // Check for missing photos
    if (listing.photo_count === 0) {
      flags.push('NO_PHOTOS');
    }

    // Check for price anomalies
    const marketAverage = await this.getMarketAverage(listing.latitude, listing.longitude);
    if (marketAverage && listing.rent < marketAverage * 0.5) {
      flags.push('PRICE_TOO_LOW');
    }

    // Check for suspicious keywords
    const suspiciousKeywords = [
      'wire transfer',
      'western union',
      'urgent',
      'act now',
      'limited time',
      'cash only',
      'no questions',
      'guaranteed approval'
    ];

    const description = (listing.description || '').toLowerCase();
    const hasSuspiciousKeywords = suspiciousKeywords.some(keyword => 
      description.includes(keyword)
    );

    if (hasSuspiciousKeywords) {
      flags.push('SUSPICIOUS_KEYWORDS');
    }

    // If flags exist, update listing and notify moderators
    if (flags.length > 0) {
      await pool.query(
        `UPDATE listings 
         SET flagged = true, flag_reason = $1, status = 'pending'
         WHERE listing_id = $2`,
        [flags.join(', '), listingId]
      );

      await this.notifyModeratorsOfFlaggedListing(listingId, flags);
    }

    return flags;
  }

  async getFlaggedListings(): Promise<FlaggedListing[]> {
    const result = await pool.query(
      `SELECT listing_id, flag_reason, updated_at, status
       FROM listings
       WHERE flagged = true AND status = 'pending'
       ORDER BY updated_at ASC`
    );

    return result.rows.map(row => ({
      listingId: row.listing_id,
      flags: row.flag_reason ? row.flag_reason.split(', ') : [],
      flaggedAt: row.updated_at,
      reviewStatus: row.status
    }));
  }

  async approveListing(listingId: string, reviewerId: string): Promise<void> {
    await pool.query(
      `UPDATE listings 
       SET status = 'approved', flagged = false, flag_reason = NULL
       WHERE listing_id = $1`,
      [listingId]
    );

    // Notify listing owner
    const listingResult = await pool.query(
      `SELECT u.email, u.name 
       FROM listings l
       JOIN users u ON l.user_id = u.user_id
       WHERE l.listing_id = $1`,
      [listingId]
    );

    if (listingResult.rows.length > 0) {
      const { email, name } = listingResult.rows[0];
      await sendEmail(
        email,
        'Listing Approved',
        `Hi ${name},\n\nYour listing has been reviewed and approved! It is now visible to other users.\n\nBest regards,\nHousemate Team`
      );
    }
  }

  async rejectListing(listingId: string, reviewerId: string, reason: string): Promise<void> {
    await pool.query(
      `UPDATE listings 
       SET status = 'rejected', flagged = true
       WHERE listing_id = $1`,
      [listingId]
    );

    // Notify listing owner
    const listingResult = await pool.query(
      `SELECT u.email, u.name 
       FROM listings l
       JOIN users u ON l.user_id = u.user_id
       WHERE l.listing_id = $1`,
      [listingId]
    );

    if (listingResult.rows.length > 0) {
      const { email, name } = listingResult.rows[0];
      await sendEmail(
        email,
        'Listing Rejected',
        `Hi ${name},\n\nYour listing has been reviewed and rejected. Reason: ${reason}\n\nPlease update your listing and resubmit.\n\nBest regards,\nHousemate Team`
      );
    }
  }

  // Report Methods
  async createReport(
    reporterUserId: string,
    reportedUserId: string | undefined,
    listingId: string | undefined,
    issueType: 'fraud' | 'harassment' | 'spam' | 'inappropriate_content' | 'other',
    description: string
  ): Promise<Report> {
    const result = await pool.query(
      `INSERT INTO reports 
       (reporter_user_id, reported_user_id, listing_id, issue_type, description, status, created_at)
       VALUES ($1, $2, $3, $4, $5, 'pending', NOW())
       RETURNING *`,
      [reporterUserId, reportedUserId, listingId, issueType, description]
    );

    // Notify moderators
    await this.notifyModeratorsOfNewReport(result.rows[0].report_id);

    return this.mapToReport(result.rows[0]);
  }

  async getReports(status?: string): Promise<Report[]> {
    let query = 'SELECT * FROM reports';
    const params: any[] = [];

    if (status) {
      query += ' WHERE status = $1';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, params);
    return result.rows.map(row => this.mapToReport(row));
  }

  async getReport(reportId: string): Promise<Report | null> {
    const result = await pool.query(
      'SELECT * FROM reports WHERE report_id = $1',
      [reportId]
    );

    if (result.rows.length === 0) return null;
    return this.mapToReport(result.rows[0]);
  }

  async resolveReport(
    reportId: string,
    resolverId: string,
    resolutionNotes: string
  ): Promise<void> {
    await pool.query(
      `UPDATE reports 
       SET status = 'resolved', resolved_by = $1, resolution_notes = $2, resolved_at = NOW()
       WHERE report_id = $3`,
      [resolverId, resolutionNotes, reportId]
    );

    // Send notification to reporter
    const reportResult = await pool.query(
      `SELECT r.*, u.email, u.name 
       FROM reports r
       JOIN users u ON r.reporter_user_id = u.user_id
       WHERE r.report_id = $1`,
      [reportId]
    );

    if (reportResult.rows.length > 0) {
      const { email, name } = reportResult.rows[0];
      await sendEmail(
        email,
        'Report Resolved',
        `Hi ${name},\n\nThank you for your report. We have reviewed and taken appropriate action.\n\nResolution: ${resolutionNotes}\n\nBest regards,\nHousemate Team`
      );
    }
  }

  async dismissReport(reportId: string, resolverId: string): Promise<void> {
    await pool.query(
      `UPDATE reports 
       SET status = 'dismissed', resolved_by = $1, resolved_at = NOW()
       WHERE report_id = $2`,
      [resolverId, reportId]
    );
  }

  // Helper Methods
  private async getMarketAverage(latitude: number, longitude: number): Promise<number | null> {
    // Get average rent within 2 miles
    const result = await pool.query(
      `SELECT AVG(rent) as avg_rent
       FROM listings
       WHERE status = 'approved'
       AND ST_DWithin(
         location,
         ST_MakePoint($1, $2)::geography,
         3218.69  -- 2 miles in meters
       )`,
      [longitude, latitude]
    );

    if (result.rows.length > 0 && result.rows[0].avg_rent) {
      return parseFloat(result.rows[0].avg_rent);
    }

    return null;
  }

  private async notifyModeratorsOfNewVerification(userId: string): Promise<void> {
    // Get moderator emails (users with admin role)
    const result = await pool.query(
      `SELECT email FROM users WHERE role = 'admin' OR is_moderator = true`
    );

    const moderatorEmails = result.rows.map(row => row.email);

    if (moderatorEmails.length > 0) {
      await sendEmail(
        moderatorEmails.join(','),
        'New ID Verification Request',
        `A new ID verification request has been submitted by user ${userId}. Please review it in the moderation dashboard.`
      );
    }
  }

  private async notifyModeratorsOfFlaggedListing(listingId: string, flags: string[]): Promise<void> {
    const result = await pool.query(
      `SELECT email FROM users WHERE role = 'admin' OR is_moderator = true`
    );

    const moderatorEmails = result.rows.map(row => row.email);

    if (moderatorEmails.length > 0) {
      await sendEmail(
        moderatorEmails.join(','),
        'Listing Flagged for Review',
        `Listing ${listingId} has been flagged for the following reasons: ${flags.join(', ')}. Please review it in the moderation dashboard.`
      );
    }
  }

  private async notifyModeratorsOfNewReport(reportId: string): Promise<void> {
    const result = await pool.query(
      `SELECT email FROM users WHERE role = 'admin' OR is_moderator = true`
    );

    const moderatorEmails = result.rows.map(row => row.email);

    if (moderatorEmails.length > 0) {
      await sendEmail(
        moderatorEmails.join(','),
        'New Report Submitted',
        `A new report (ID: ${reportId}) has been submitted. Please review it in the moderation dashboard.`
      );
    }
  }

  private mapToIDVerificationRequest(row: any): IDVerificationRequest {
    return {
      userId: row.user_id,
      documentUrl: row.document_url,
      documentType: row.document_type,
      status: row.status,
      submittedAt: row.submitted_at,
      reviewedAt: row.reviewed_at,
      reviewedBy: row.reviewed_by,
      rejectionReason: row.rejection_reason
    };
  }

  private mapToReport(row: any): Report {
    return {
      reportId: row.report_id,
      reporterUserId: row.reporter_user_id,
      reportedUserId: row.reported_user_id,
      listingId: row.listing_id,
      issueType: row.issue_type,
      description: row.description,
      status: row.status,
      resolutionNotes: row.resolution_notes,
      resolvedBy: row.resolved_by,
      createdAt: row.created_at,
      resolvedAt: row.resolved_at
    };
  }
}

export const moderationService = new ModerationService();
