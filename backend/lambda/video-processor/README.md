# Video Processor Lambda Function

This AWS Lambda function automatically compresses uploaded videos to optimize them for streaming.

## Features

- Compresses videos to 720p resolution
- Uses H.264 codec with 2 Mbps bitrate
- AAC audio at 128 kbps
- Automatically triggered when videos are uploaded to S3
- Updates listing record with processed video URL

## Setup Instructions

### 1. Create FFmpeg Layer

The Lambda function requires FFmpeg. You can either:

**Option A: Use pre-built layer**
```bash
# Use a public FFmpeg layer for your region
# Example ARN: arn:aws:lambda:us-east-1:145266761615:layer:ffmpeg:4
```

**Option B: Build your own layer**
```bash
mkdir -p ffmpeg-layer/bin
cd ffmpeg-layer
# Download static FFmpeg binary
wget https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz
tar xf ffmpeg-release-amd64-static.tar.xz
cp ffmpeg-*-amd64-static/ffmpeg bin/
cd ..
zip -r ffmpeg-layer.zip ffmpeg-layer
```

### 2. Deploy Lambda Function

```bash
# Install dependencies
npm install

# Package function
npm run package

# Upload to AWS Lambda via Console or CLI
aws lambda create-function \
  --function-name video-processor \
  --runtime nodejs18.x \
  --role arn:aws:iam::ACCOUNT_ID:role/lambda-execution-role \
  --handler index.handler \
  --zip-file fileb://function.zip \
  --timeout 300 \
  --memory-size 1024 \
  --layers arn:aws:lambda:REGION:ACCOUNT_ID:layer:ffmpeg:VERSION
```

### 3. Configure S3 Trigger

1. Go to Lambda function in AWS Console
2. Add trigger → S3
3. Select your listing media bucket
4. Set prefix: `videos/upload/`
5. Set suffix: `.mp4`
6. Enable trigger

### 4. Set Environment Variables

In Lambda configuration, add:
- `DATABASE_URL`: PostgreSQL connection string
- `CLOUDFRONT_DOMAIN`: CloudFront distribution domain (optional)

### 5. Configure IAM Permissions

Lambda execution role needs:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject"
      ],
      "Resource": "arn:aws:s3:::your-bucket-name/*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents"
      ],
      "Resource": "arn:aws:logs:*:*:*"
    }
  ]
}
```

## Testing

Upload a test video:
```bash
aws s3 cp test-video.mp4 s3://your-bucket/videos/upload/test-listing-id/test.mp4
```

Check CloudWatch Logs for processing status.

## Video Specifications

**Input:**
- Format: MP4
- Max size: 50MB
- Duration: 30-60 seconds

**Output:**
- Format: MP4 (H.264)
- Resolution: 1280x720 (720p)
- Video bitrate: 2 Mbps
- Audio: AAC, 128 kbps
- Optimized for streaming (faststart flag)

## Troubleshooting

**Lambda timeout:**
- Increase timeout to 5 minutes (300 seconds)
- Increase memory to 1024 MB or higher

**FFmpeg not found:**
- Verify FFmpeg layer is attached
- Check layer path is `/opt/bin/ffmpeg`

**Database connection fails:**
- Verify DATABASE_URL environment variable
- Check Lambda has VPC access if RDS is in VPC
- Verify security group allows Lambda access

## Cost Estimation

For 100 video uploads per month:
- Lambda execution: ~$0.50
- S3 storage: ~$0.50
- Data transfer: ~$1.00
- **Total: ~$2.00/month**
