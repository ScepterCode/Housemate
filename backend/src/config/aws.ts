import { S3Client } from '@aws-sdk/client-s3';
import dotenv from 'dotenv';

dotenv.config();

// Initialize S3 client
export const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
});

// S3 bucket names
export const S3_BUCKETS = {
  PROFILE_PHOTOS: process.env.S3_PROFILE_PHOTOS_BUCKET || 'housemate-profile-photos',
  LISTING_MEDIA: process.env.S3_LISTING_MEDIA_BUCKET || 'housemate-listing-media',
  VERIFICATION_DOCS: process.env.S3_VERIFICATION_DOCS_BUCKET || 'housemate-verification-docs',
};

// CloudFront domain
export const CLOUDFRONT_DOMAIN = process.env.CLOUDFRONT_DOMAIN || '';
