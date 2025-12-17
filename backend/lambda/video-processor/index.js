/**
 * AWS Lambda Function for Video Compression
 * 
 * This Lambda function is triggered when a video is uploaded to S3.
 * It compresses the video to 720p H.264 format with 2 Mbps bitrate.
 * 
 * Deployment Instructions:
 * 1. Create a Lambda function in AWS Console
 * 2. Add FFmpeg layer (arn:aws:lambda:region:account-id:layer:ffmpeg:version)
 * 3. Configure S3 trigger for videos/upload/* prefix
 * 4. Set environment variables: DESTINATION_BUCKET, DATABASE_URL
 * 5. Grant Lambda permissions to read/write S3 and update RDS
 */

const AWS = require('aws-sdk');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const s3 = new AWS.S3();

exports.handler = async (event) => {
  console.log('Video processing Lambda triggered');
  
  // Get the uploaded video details from S3 event
  const bucket = event.Records[0].s3.bucket.name;
  const key = decodeURIComponent(event.Records[0].s3.object.key.replace(/\+/g, ' '));
  
  console.log(`Processing video: ${bucket}/${key}`);
  
  // Extract listing ID from key (format: videos/upload/{listingId}/{filename}.mp4)
  const keyParts = key.split('/');
  const listingId = keyParts[2];
  
  try {
    // Download video from S3
    const inputPath = `/tmp/input.mp4`;
    const outputPath = `/tmp/output.mp4`;
    
    console.log('Downloading video from S3...');
    const videoData = await s3.getObject({ Bucket: bucket, Key: key }).promise();
    fs.writeFileSync(inputPath, videoData.Body);
    
    // Compress video using FFmpeg
    console.log('Compressing video...');
    await compressVideo(inputPath, outputPath);
    
    // Upload compressed video to S3
    const outputKey = key.replace('/upload/', '/processed/');
    console.log(`Uploading compressed video to: ${outputKey}`);
    
    const compressedVideo = fs.readFileSync(outputPath);
    await s3.putObject({
      Bucket: bucket,
      Key: outputKey,
      Body: compressedVideo,
      ContentType: 'video/mp4'
    }).promise();
    
    // Generate CloudFront URL
    const cloudFrontDomain = process.env.CLOUDFRONT_DOMAIN;
    const videoUrl = cloudFrontDomain 
      ? `https://${cloudFrontDomain}/${outputKey}`
      : `https://${bucket}.s3.amazonaws.com/${outputKey}`;
    
    // Update listing in database with processed video URL
    console.log('Updating listing in database...');
    await updateListingVideoUrl(listingId, videoUrl);
    
    // Clean up temp files
    fs.unlinkSync(inputPath);
    fs.unlinkSync(outputPath);
    
    console.log('Video processing completed successfully');
    
    return {
      statusCode: 200,
      body: JSON.stringify({
        message: 'Video processed successfully',
        listingId: listingId,
        videoUrl: videoUrl
      })
    };
    
  } catch (error) {
    console.error('Error processing video:', error);
    
    // Optionally: Send notification to admin about failed processing
    // await notifyAdminOfFailure(listingId, error.message);
    
    throw error;
  }
};

/**
 * Compress video using FFmpeg
 */
function compressVideo(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn('/opt/bin/ffmpeg', [
      '-i', inputPath,
      '-vcodec', 'libx264',
      '-s', '1280x720',
      '-b:v', '2000k',
      '-acodec', 'aac',
      '-b:a', '128k',
      '-movflags', '+faststart',
      '-y',
      outputPath
    ]);
    
    ffmpeg.stderr.on('data', (data) => {
      console.log(`FFmpeg: ${data}`);
    });
    
    ffmpeg.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`FFmpeg exited with code ${code}`));
      }
    });
    
    ffmpeg.on('error', (error) => {
      reject(error);
    });
  });
}

/**
 * Update listing video URL in database
 */
async function updateListingVideoUrl(listingId, videoUrl) {
  const { Client } = require('pg');
  
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });
  
  try {
    await client.connect();
    
    const query = `
      UPDATE listings
      SET video_url = $1, updated_at = CURRENT_TIMESTAMP
      WHERE listing_id = $2
    `;
    
    await client.query(query, [videoUrl, listingId]);
    
    console.log(`Updated listing ${listingId} with video URL: ${videoUrl}`);
    
  } finally {
    await client.end();
  }
}
