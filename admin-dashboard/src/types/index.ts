export interface Admin {
  userId: string;
  email: string;
  name: string;
  role: 'admin' | 'moderator';
}

export interface FlaggedListing {
  listingId: string;
  userId: string;
  userName: string;
  userEmail: string;
  rent: number;
  address: string;
  description: string;
  photos: string[];
  videoUrl?: string;
  flagged: boolean;
  flagReason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface IDVerification {
  verificationId: string;
  userId: string;
  userName: string;
  userEmail: string;
  documentUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
}

export interface Report {
  reportId: string;
  reporterUserId: string;
  reporterName: string;
  reportedUserId?: string;
  reportedUserName?: string;
  listingId?: string;
  listingAddress?: string;
  issueType: 'fraud' | 'harassment' | 'spam' | 'inappropriate_content' | 'other';
  description: string;
  status: 'pending' | 'reviewing' | 'resolved' | 'dismissed';
  resolutionNotes?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
