export interface IDVerificationRequest {
  userId: string;
  documentUrl: string;
  documentType: 'passport' | 'drivers_license' | 'national_id';
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
  rejectionReason?: string;
}

export interface Report {
  reportId: string;
  reporterUserId: string;
  reportedUserId?: string;
  listingId?: string;
  issueType: 'fraud' | 'harassment' | 'spam' | 'inappropriate_content' | 'other';
  description: string;
  status: 'pending' | 'reviewing' | 'resolved' | 'dismissed';
  resolutionNotes?: string;
  resolvedBy?: string;
  createdAt: Date;
  resolvedAt?: Date;
}

export interface FlaggedListing {
  listingId: string;
  flags: string[];
  flaggedAt: Date;
  reviewStatus: 'pending' | 'approved' | 'rejected';
}

export interface VerificationLevel {
  level: 'none' | 'basic' | 'premium';
  verifiedEmail: boolean;
  verifiedStudent: boolean;
  verifiedId: boolean;
}
