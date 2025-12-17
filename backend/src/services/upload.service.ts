import { PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3Client, S3_BUCKETS, CLOUDFRONT_DOMAIN } from '../config/aws';
import { v4 as uuidv4 } from 'uuid';
import sharp from 'sharp';

export class UploadService {
  /**
   * Generate presigned URL for photo upload
   */
  async generatePresignedUrl(
    userId: string,
    fileType: 'profile' | 'listing' | 'verification',
    contentType: string
  ): Promise<{ uploadUrl: string; key: string; publicUrl: string }> {
    // Validate content type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(contentType)) {
      throw new Error('Invalid file type. Only JPEG and PNG are allowed');
    }

    // Determine bucket based on file type
    let bucket: string;
    let prefix: string;

    switch (fileType) {
      case 'profile':
        bucket = S3_BUCKETS.PROFILE_PHOTOS;
        prefix = 'profiles';
        break;
      case 'listing':
        bucket = S3_BUCKETS.LISTING_MEDIA;
        prefix = 'listings';
        break;
      case 'verification':
        bucket = S3_BUCKETS.VERIFICATION_DOCS;
        prefix = 'verification';
        break;
      default:
        throw new Error('Invalid file type');
    }

    // Generate unique key
    const fileExtension = contentType.split('/')[1];
    const key = `${prefix}/${userId}/${uuidv4()}.${fileExtension}`;

    // Create presigned URL (valid for 15 minutes)
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 900 });

    // Generate public URL
    const publicUrl = CLOUDFRONT_DOMAIN
      ? `https://${CLOUDFRONT_DOMAIN}/${key}`
      : `https://${bucket}.s3.amazonaws.com/${key}`;

    return { uploadUrl, key, publicUrl };
  }

  /**
   * Upload photo directly to S3 (for server-side uploads)
   */
  async uploadPhoto(
    buffer: Buffer,
    userId: string,
    fileType: 'profile' | 'listing' | 'verification',
    contentType: string,
    encrypted: boolean = false
  ): Promise<string> {
    // Validate content type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(contentType)) {
      throw new Error('Invalid file type. Only JPEG and PNG are allowed');
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (buffer.length > maxSize) {
      throw new Error('File size exceeds 5MB limit');
    }

    // Compress and optimize image (skip for verification docs to preserve quality)
    const optimizedBuffer = fileType === 'verification' 
      ? buffer 
      : await this.compressImage(buffer);

    // Determine bucket based on file type
    let bucket: string;
    let prefix: string;

    switch (fileType) {
      case 'profile':
        bucket = S3_BUCKETS.PROFILE_PHOTOS;
        prefix = 'profiles';
        break;
      case 'listing':
        bucket = S3_BUCKETS.LISTING_MEDIA;
        prefix = 'listings';
        break;
      case 'verification':
        bucket = S3_BUCKETS.VERIFICATION_DOCS;
        prefix = 'verification';
        break;
      default:
        throw new Error('Invalid file type');
    }

    // Generate unique key
    const fileExtension = contentType.split('/')[1];
    const key = `${prefix}/${userId}/${uuidv4()}.${fileExtension}`;

    // Upload to S3 with optional encryption
    const uploadParams: any = {
      Bucket: bucket,
      Key: key,
      Body: optimizedBuffer,
      ContentType: contentType,
    };

    // Add server-side encryption for sensitive documents
    if (encrypted) {
      uploadParams.ServerSideEncryption = 'AES256';
    }

    const command = new PutObjectCommand(uploadParams);

    await s3Client.send(command);

    // Return public URL
    const publicUrl = CLOUDFRONT_DOMAIN
      ? `https://${CLOUDFRONT_DOMAIN}/${key}`
      : `https://${bucket}.s3.amazonaws.com/${key}`;

    return publicUrl;
  }

  /**
   * Generate presigned URL for video upload
   */
  async generateVideoPresignedUrl(
    userId: string,
    listingId: string,
    contentType: string
  ): Promise<{ uploadUrl: string; key: string }> {
    // Validate content type
    if (contentType !== 'video/mp4') {
      throw new Error('Invalid file type. Only MP4 videos are allowed');
    }

    const bucket = S3_BUCKETS.LISTING_MEDIA;
    const key = `videos/upload/${listingId}/${uuidv4()}.mp4`;

    // Create presigned URL (valid for 30 minutes for large video uploads)
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 1800 });

    return { uploadUrl, key };
  }

  /**
   * Upload video directly to S3 (for server-side uploads)
   */
  async uploadVideo(
    buffer: Buffer,
    listingId: string,
    contentType: string
  ): Promise<string> {
    // Validate content type
    if (contentType !== 'video/mp4') {
      throw new Error('Invalid file type. Only MP4 videos are allowed');
    }

    // Validate file size (50MB max)
    const maxSize = 50 * 1024 * 1024; // 50MB in bytes
    if (buffer.length > maxSize) {
      throw new Error('File size exceeds 50MB limit');
    }

    const bucket = S3_BUCKETS.LISTING_MEDIA;
    const key = `videos/upload/${listingId}/${uuidv4()}.mp4`;

    // Upload to S3
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    });

    await s3Client.send(command);

    // Return the upload key (Lambda will process and create processed version)
    return key;
  }

  /**
   * Get processed video URL
   */
  getProcessedVideoUrl(key: string): string {
    // Replace /upload/ with /processed/ in the key
    const processedKey = key.replace('/upload/', '/processed/');
    
    return CLOUDFRONT_DOMAIN
      ? `https://${CLOUDFRONT_DOMAIN}/${processedKey}`
      : `https://${S3_BUCKETS.LISTING_MEDIA}.s3.amazonaws.com/${processedKey}`;
  }

  /**
   * Delete photo from S3
   */
  async deletePhoto(photoUrl: string): Promise<void> {
    try {
      // Extract key from URL
      const url = new URL(photoUrl);
      const key = url.pathname.substring(1); // Remove leading slash

      // Determine bucket from key prefix
      let bucket: string;
      if (key.startsWith('profiles/')) {
        bucket = S3_BUCKETS.PROFILE_PHOTOS;
      } else if (key.startsWith('listings/')) {
        bucket = S3_BUCKETS.LISTING_MEDIA;
      } else if (key.startsWith('verification/')) {
        bucket = S3_BUCKETS.VERIFICATION_DOCS;
      } else {
        throw new Error('Invalid photo URL');
      }

      const command = new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
      });

      await s3Client.send(command);
    } catch (error) {
      console.error('Error deleting photo:', error);
      throw new Error('Failed to delete photo');
    }
  }

  /**
   * Compress image using sharp
   */
  private async compressImage(buffer: Buffer): Promise<Buffer> {
    try {
      return await sharp(buffer)
        .resize(1200, 1200, {
          fit: 'inside',
          withoutEnlargement: true,
        })
        .jpeg({ quality: 85 })
        .toBuffer();
    } catch (error) {
      console.error('Error compressing image:', error);
      // If compression fails, return original buffer
      return buffer;
    }
  }
}

export default new UploadService();

// Export helper function for moderation service
export async function uploadToS3(
  buffer: Buffer,
  key: string,
  contentType: string,
  encrypted: boolean = false
): Promise<string> {
  const bucket = S3_BUCKETS.VERIFICATION_DOCS;

  const uploadParams: any = {
    Bucket: bucket,
    Key: key,
    Body: buffer,
    ContentType: contentType,
  };

  if (encrypted) {
    uploadParams.ServerSideEncryption = 'AES256';
  }

  const command = new PutObjectCommand(uploadParams);
  await s3Client.send(command);

  return CLOUDFRONT_DOMAIN
    ? `https://${CLOUDFRONT_DOMAIN}/${key}`
    : `https://${bucket}.s3.amazonaws.com/${key}`;
}

export function getS3Url(key: string): string {
  const bucket = S3_BUCKETS.VERIFICATION_DOCS;
  return CLOUDFRONT_DOMAIN
    ? `https://${CLOUDFRONT_DOMAIN}/${key}`
    : `https://${bucket}.s3.amazonaws.com/${key}`;
}
