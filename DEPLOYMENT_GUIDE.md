# Deployment Guide

## Overview

This guide provides comprehensive instructions for deploying the Housemate application to production environments. It covers both backend API deployment to AWS and mobile app deployment to app stores.

**Target Environments:**
- Backend: AWS (EC2/ECS, RDS, S3, CloudFront)
- Mobile: iOS App Store, Google Play Store

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Configuration](#environment-configuration)
3. [Backend Deployment](#backend-deployment)
4. [Mobile App Deployment](#mobile-app-deployment)
5. [Database Migration](#database-migration)
6. [Monitoring and Logging](#monitoring-and-logging)
7. [Rollback Procedures](#rollback-procedures)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Accounts and Access

- [ ] AWS Account with admin access
- [ ] Apple Developer Account ($99/year)
- [ ] Google Play Developer Account ($25 one-time)
- [ ] Expo Account with EAS access
- [ ] Domain name and DNS access
- [ ] GitHub repository access
- [ ] Sentry account for error tracking

### Required Tools

```bash
# Install Node.js 18+
node --version  # Should be 18.x or higher

# Install AWS CLI
aws --version

# Install EAS CLI
npm install -g eas-cli

# Install Docker (for local testing)
docker --version

# Install PostgreSQL client (for database management)
psql --version
```

### Required Credentials

Store these securely (use AWS Secrets Manager or similar):

- AWS Access Key ID and Secret
- Database credentials
- JWT secret key
- Google Maps API key
- Apple Developer credentials
- Google Play service account key
- Sentry DSN
- Email service credentials (AWS SES)

## Environment Configuration

### Backend Environment Variables

Create `.env.production` file:

```bash
# Application
NODE_ENV=production
PORT=3000
API_URL=https://api.housemate.app

# Database
DATABASE_URL=postgresql://username:password@prod-db.rds.amazonaws.com:5432/housemate
DATABASE_SSL=true
DATABASE_POOL_MIN=2
DATABASE_POOL_MAX=10

# Redis
REDIS_URL=redis://prod-cache.elasticache.amazonaws.com:6379
REDIS_TLS=true

# Authentication
JWT_SECRET=<generate-secure-random-string>
JWT_EXPIRATION=24h
BCRYPT_ROUNDS=12

# AWS Services
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=<your-access-key>
AWS_SECRET_ACCESS_KEY=<your-secret-key>
S3_BUCKET_PHOTOS=housemate-prod-photos
S3_BUCKET_VIDEOS=housemate-prod-videos
S3_BUCKET_DOCUMENTS=housemate-prod-documents
CLOUDFRONT_DOMAIN=cdn.housemate.app

# External APIs
GOOGLE_MAPS_API_KEY=<your-google-maps-key>
SAGEMAKER_ENDPOINT=housemate-ml-prod

# Email
AWS_SES_REGION=us-east-1
FROM_EMAIL=noreply@housemate.app
SUPPORT_EMAIL=support@housemate.app

# Monitoring
SENTRY_DSN=<your-sentry-dsn>
LOG_LEVEL=info

# Security
CORS_ORIGIN=https://housemate.app,https://www.housemate.app
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100
AUTH_RATE_LIMIT_MAX=5
```

### Mobile App Environment Variables

Create `mobile/.env.production`:

```bash
# API
API_URL=https://api.housemate.app
API_TIMEOUT=30000

# Analytics
ANALYTICS_ENABLED=true
ANALYTICS_API_KEY=<your-analytics-key>

# Sentry
SENTRY_DSN=<your-sentry-dsn>
SENTRY_ENVIRONMENT=production

# Feature Flags
ENABLE_VIDEO_TOURS=true
ENABLE_ML_MATCHING=true
ENABLE_PUSH_NOTIFICATIONS=true

# App Configuration
APP_VERSION=1.0.0
BUILD_NUMBER=1
```

## Backend Deployment

### Option 1: AWS EC2 with Docker

#### 1. Build Docker Image

```bash
cd backend

# Build image
docker build -t housemate-api:latest .

# Tag for ECR
docker tag housemate-api:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/housemate-api:latest

# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Push to ECR
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/housemate-api:latest
```

#### 2. Deploy to EC2

```bash
# SSH into EC2 instance
ssh -i your-key.pem ec2-user@your-instance-ip

# Pull latest image
docker pull <account-id>.dkr.ecr.us-east-1.amazonaws.com/housemate-api:latest

# Stop existing container
docker stop housemate-api || true
docker rm housemate-api || true

# Run new container
docker run -d \
  --name housemate-api \
  --restart unless-stopped \
  -p 3000:3000 \
  --env-file /home/ec2-user/.env.production \
  <account-id>.dkr.ecr.us-east-1.amazonaws.com/housemate-api:latest

# Check logs
docker logs -f housemate-api
```

#### 3. Configure Load Balancer

```bash
# Create Application Load Balancer
aws elbv2 create-load-balancer \
  --name housemate-alb \
  --subnets subnet-xxx subnet-yyy \
  --security-groups sg-xxx

# Create target group
aws elbv2 create-target-group \
  --name housemate-targets \
  --protocol HTTP \
  --port 3000 \
  --vpc-id vpc-xxx \
  --health-check-path /health

# Register targets
aws elbv2 register-targets \
  --target-group-arn <target-group-arn> \
  --targets Id=<instance-id>
```

### Option 2: AWS ECS (Recommended for Production)

#### 1. Create ECS Cluster

```bash
# Create cluster
aws ecs create-cluster --cluster-name housemate-cluster

# Create task definition
aws ecs register-task-definition --cli-input-json file://task-definition.json
```

**task-definition.json:**
```json
{
  "family": "housemate-api",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "containerDefinitions": [
    {
      "name": "housemate-api",
      "image": "<account-id>.dkr.ecr.us-east-1.amazonaws.com/housemate-api:latest",
      "portMappings": [
        {
          "containerPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {"name": "NODE_ENV", "value": "production"}
      ],
      "secrets": [
        {"name": "DATABASE_URL", "valueFrom": "arn:aws:secretsmanager:..."},
        {"name": "JWT_SECRET", "valueFrom": "arn:aws:secretsmanager:..."}
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/housemate-api",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

#### 2. Create ECS Service

```bash
aws ecs create-service \
  --cluster housemate-cluster \
  --service-name housemate-api \
  --task-definition housemate-api \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx,subnet-yyy],securityGroups=[sg-xxx],assignPublicIp=ENABLED}" \
  --load-balancers "targetGroupArn=<target-group-arn>,containerName=housemate-api,containerPort=3000"
```

### Database Setup

#### 1. Create RDS Instance

```bash
aws rds create-db-instance \
  --db-instance-identifier housemate-prod-db \
  --db-instance-class db.t3.medium \
  --engine postgres \
  --engine-version 15.3 \
  --master-username admin \
  --master-user-password <secure-password> \
  --allocated-storage 100 \
  --storage-type gp3 \
  --multi-az \
  --backup-retention-period 7 \
  --preferred-backup-window "03:00-04:00" \
  --preferred-maintenance-window "sun:04:00-sun:05:00" \
  --storage-encrypted \
  --enable-cloudwatch-logs-exports '["postgresql"]'
```

#### 2. Run Migrations

```bash
cd backend

# Set database URL
export DATABASE_URL="postgresql://admin:password@prod-db.rds.amazonaws.com:5432/housemate"

# Run migrations
npm run migrate

# Seed initial data
npm run seed
```

### S3 and CloudFront Setup

#### 1. Create S3 Buckets

```bash
# Create buckets
aws s3 mb s3://housemate-prod-photos
aws s3 mb s3://housemate-prod-videos
aws s3 mb s3://housemate-prod-documents

# Configure bucket policies
aws s3api put-bucket-policy \
  --bucket housemate-prod-photos \
  --policy file://bucket-policy.json

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket housemate-prod-photos \
  --versioning-configuration Status=Enabled

# Enable encryption
aws s3api put-bucket-encryption \
  --bucket housemate-prod-photos \
  --server-side-encryption-configuration '{
    "Rules": [{
      "ApplyServerSideEncryptionByDefault": {
        "SSEAlgorithm": "AES256"
      }
    }]
  }'
```

#### 2. Create CloudFront Distribution

```bash
aws cloudfront create-distribution \
  --origin-domain-name housemate-prod-photos.s3.amazonaws.com \
  --default-root-object index.html
```

### Lambda Functions

#### Deploy Video Processing Lambda

```bash
cd backend/lambda/video-processor

# Install dependencies
npm install

# Create deployment package
zip -r function.zip .

# Create Lambda function
aws lambda create-function \
  --function-name housemate-video-processor \
  --runtime nodejs18.x \
  --role arn:aws:iam::account-id:role/lambda-execution-role \
  --handler index.handler \
  --zip-file fileb://function.zip \
  --timeout 300 \
  --memory-size 1024

# Configure S3 trigger
aws s3api put-bucket-notification-configuration \
  --bucket housemate-prod-videos \
  --notification-configuration file://s3-notification.json
```

## Mobile App Deployment

### iOS App Store Deployment

#### 1. Prepare App Store Connect

1. Log in to [App Store Connect](https://appstoreconnect.apple.com)
2. Create new app:
   - Name: Housemate
   - Primary Language: English
   - Bundle ID: com.housemate.app
   - SKU: housemate-ios
3. Fill in app information:
   - Category: Lifestyle
   - Content Rights: Yes
   - Age Rating: 17+ (due to user-generated content)

#### 2. Prepare App Metadata

Create `mobile/app-store-metadata/`:

- **App Name**: Housemate - Roommate & Housing
- **Subtitle**: Find Compatible Roommates
- **Description**: (4000 characters max)
- **Keywords**: roommate, housing, apartment, sublet, student housing
- **Support URL**: https://housemate.app/support
- **Marketing URL**: https://housemate.app
- **Privacy Policy URL**: https://housemate.app/privacy

#### 3. Prepare Screenshots

Required sizes:
- 6.7" Display (iPhone 14 Pro Max): 1290 x 2796
- 6.5" Display (iPhone 11 Pro Max): 1242 x 2688
- 5.5" Display (iPhone 8 Plus): 1242 x 2208
- 12.9" iPad Pro: 2048 x 2732

#### 4. Build and Submit

```bash
cd mobile

# Update version in app.json
# version: "1.0.0"
# ios.buildNumber: "1"

# Build for production
eas build --profile production --platform ios

# Submit to App Store
eas submit --profile production --platform ios

# Or manually upload via Xcode/Transporter
```

#### 5. Submit for Review

1. Go to App Store Connect
2. Select your app
3. Create new version (1.0.0)
4. Upload build
5. Fill in "What's New" section
6. Add screenshots
7. Submit for review

**Review Timeline**: Typically 24-48 hours

### Android Play Store Deployment

#### 1. Prepare Google Play Console

1. Log in to [Google Play Console](https://play.google.com/console)
2. Create new app:
   - App name: Housemate
   - Default language: English
   - App or game: App
   - Free or paid: Free
3. Complete store listing:
   - Short description (80 characters)
   - Full description (4000 characters)
   - App icon (512 x 512)
   - Feature graphic (1024 x 500)
   - Screenshots (see requirements below)

#### 2. Prepare Screenshots

Required:
- Phone: At least 2 screenshots (min 320px, max 3840px)
- 7-inch tablet: At least 2 screenshots
- 10-inch tablet: At least 2 screenshots

#### 3. Content Rating

Complete content rating questionnaire:
- Violence: None
- Sexual content: None
- Language: None
- Controlled substances: None
- Gambling: None
- User interaction: Yes (users can communicate)
- Share location: Yes
- Personal information: Yes (email, name)

#### 4. Build and Submit

```bash
cd mobile

# Update version in app.json
# version: "1.0.0"
# android.versionCode: 1

# Build for production
eas build --profile production --platform android

# Submit to Play Store
eas submit --profile production --platform android
```

#### 5. Create Release

1. Go to Google Play Console
2. Production > Create new release
3. Upload AAB file
4. Add release notes
5. Review and rollout

**Review Timeline**: Typically a few hours to 1 day

### Post-Deployment Mobile

#### 1. Monitor Crash Reports

- Check Sentry for crash reports
- Monitor app store reviews
- Track analytics for adoption

#### 2. Gradual Rollout

**iOS:**
- Use phased release (7-day rollout)
- Monitor crash rate and reviews
- Pause if issues detected

**Android:**
- Start with 5% rollout
- Increase to 10%, 25%, 50%, 100% over days
- Monitor metrics at each stage

## Database Migration

### Pre-Migration Checklist

- [ ] Backup current database
- [ ] Test migrations on staging
- [ ] Verify rollback procedure
- [ ] Schedule maintenance window
- [ ] Notify users of downtime (if any)

### Migration Process

```bash
# 1. Backup database
pg_dump -h prod-db.rds.amazonaws.com -U admin -d housemate > backup-$(date +%Y%m%d).sql

# 2. Run migrations
cd backend
export DATABASE_URL="postgresql://admin:password@prod-db.rds.amazonaws.com:5432/housemate"
npm run migrate

# 3. Verify migrations
npm run migrate:status

# 4. Test application
curl https://api.housemate.app/health
```

### Rollback Procedure

```bash
# Restore from backup
psql -h prod-db.rds.amazonaws.com -U admin -d housemate < backup-20251123.sql

# Or rollback specific migration
npm run migrate:rollback
```

## Monitoring and Logging

### CloudWatch Setup

#### 1. Create Log Groups

```bash
aws logs create-log-group --log-group-name /aws/housemate/api
aws logs create-log-group --log-group-name /aws/housemate/lambda
```

#### 2. Create Alarms

```bash
# High error rate alarm
aws cloudwatch put-metric-alarm \
  --alarm-name housemate-high-error-rate \
  --alarm-description "Alert when error rate exceeds 5%" \
  --metric-name Errors \
  --namespace AWS/ApplicationELB \
  --statistic Sum \
  --period 300 \
  --evaluation-periods 2 \
  --threshold 5 \
  --comparison-operator GreaterThanThreshold \
  --alarm-actions arn:aws:sns:us-east-1:account-id:alerts

# High response time alarm
aws cloudwatch put-metric-alarm \
  --alarm-name housemate-slow-response \
  --alarm-description "Alert when p95 response time exceeds 1s" \
  --metric-name TargetResponseTime \
  --namespace AWS/ApplicationELB \
  --statistic Average \
  --period 300 \
  --evaluation-periods 2 \
  --threshold 1000 \
  --comparison-operator GreaterThanThreshold \
  --alarm-actions arn:aws:sns:us-east-1:account-id:alerts
```

### Sentry Configuration

```javascript
// backend/src/config/sentry.ts
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  beforeSend(event) {
    // Filter sensitive data
    if (event.request) {
      delete event.request.cookies;
      delete event.request.headers?.authorization;
    }
    return event;
  },
});
```

## Rollback Procedures

### Backend Rollback

#### ECS Rollback

```bash
# List task definitions
aws ecs list-task-definitions --family-prefix housemate-api

# Update service to previous version
aws ecs update-service \
  --cluster housemate-cluster \
  --service housemate-api \
  --task-definition housemate-api:PREVIOUS_VERSION
```

#### EC2 Rollback

```bash
# SSH into instance
ssh -i your-key.pem ec2-user@your-instance-ip

# Pull previous image
docker pull <account-id>.dkr.ecr.us-east-1.amazonaws.com/housemate-api:previous-tag

# Stop current container
docker stop housemate-api
docker rm housemate-api

# Run previous version
docker run -d \
  --name housemate-api \
  --restart unless-stopped \
  -p 3000:3000 \
  --env-file /home/ec2-user/.env.production \
  <account-id>.dkr.ecr.us-east-1.amazonaws.com/housemate-api:previous-tag
```

### Mobile App Rollback

**iOS:**
- Cannot rollback once released
- Submit hotfix version immediately
- Use phased release to limit impact

**Android:**
- Can halt rollout at any percentage
- Previous version remains available
- Submit hotfix and resume rollout

## Troubleshooting

### Common Issues

#### Database Connection Fails

```bash
# Check security group rules
aws ec2 describe-security-groups --group-ids sg-xxx

# Test connection
psql -h prod-db.rds.amazonaws.com -U admin -d housemate

# Check RDS status
aws rds describe-db-instances --db-instance-identifier housemate-prod-db
```

#### High Memory Usage

```bash
# Check ECS task metrics
aws ecs describe-tasks --cluster housemate-cluster --tasks <task-arn>

# Increase memory allocation in task definition
# Update task definition with higher memory value
```

#### S3 Upload Fails

```bash
# Check bucket policy
aws s3api get-bucket-policy --bucket housemate-prod-photos

# Check IAM permissions
aws iam get-role-policy --role-name housemate-api-role --policy-name S3Access

# Test upload
aws s3 cp test.jpg s3://housemate-prod-photos/test.jpg
```

#### App Store Rejection

Common reasons:
- Missing privacy policy
- Incomplete app information
- Crashes during review
- Guideline violations

**Resolution:**
1. Address feedback from Apple
2. Update app metadata
3. Submit new build if needed
4. Resubmit for review

## Security Checklist

- [ ] All secrets stored in AWS Secrets Manager
- [ ] HTTPS enforced for all endpoints
- [ ] Database encrypted at rest
- [ ] S3 buckets not publicly accessible
- [ ] IAM roles follow least privilege
- [ ] Security groups properly configured
- [ ] Rate limiting enabled
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS prevention (input sanitization)
- [ ] CORS properly configured
- [ ] JWT tokens expire appropriately
- [ ] Passwords hashed with bcrypt (12+ rounds)

## Performance Checklist

- [ ] CDN configured for static assets
- [ ] Database indexes created
- [ ] Redis caching enabled
- [ ] API response times < 500ms (p95)
- [ ] Image compression enabled
- [ ] Video compression enabled
- [ ] Lazy loading implemented
- [ ] Connection pooling configured
- [ ] Auto-scaling enabled

## Post-Deployment Checklist

- [ ] Health check endpoint responding
- [ ] All API endpoints functional
- [ ] Database migrations successful
- [ ] S3 uploads working
- [ ] CloudFront serving content
- [ ] Push notifications working
- [ ] Email sending working
- [ ] Analytics tracking
- [ ] Error monitoring active
- [ ] Logs being collected
- [ ] Alarms configured
- [ ] Backup schedule verified
- [ ] SSL certificates valid
- [ ] DNS records correct
- [ ] Mobile apps submitted
- [ ] Documentation updated

## Support and Maintenance

### Regular Maintenance Tasks

**Daily:**
- Monitor error rates
- Check system health
- Review user feedback

**Weekly:**
- Review performance metrics
- Check database size
- Update dependencies (security patches)

**Monthly:**
- Review and optimize costs
- Database maintenance (VACUUM, ANALYZE)
- Security audit
- Backup verification

### Emergency Contacts

- **On-Call Engineer**: [Phone/Email]
- **DevOps Lead**: [Phone/Email]
- **Product Manager**: [Phone/Email]
- **AWS Support**: [Support Plan Details]

### Useful Commands

```bash
# Check API health
curl https://api.housemate.app/health

# View recent logs
aws logs tail /aws/housemate/api --follow

# Check ECS service status
aws ecs describe-services --cluster housemate-cluster --services housemate-api

# Check RDS status
aws rds describe-db-instances --db-instance-identifier housemate-prod-db

# List recent builds
eas build:list --platform all --limit 10

# View app store status
# iOS: Check App Store Connect
# Android: Check Google Play Console
```

## Additional Resources

- [AWS Documentation](https://docs.aws.amazon.com/)
- [EAS Documentation](https://docs.expo.dev/eas/)
- [App Store Connect Help](https://developer.apple.com/help/app-store-connect/)
- [Google Play Console Help](https://support.google.com/googleplay/android-developer/)
- [Sentry Documentation](https://docs.sentry.io/)

---

**Last Updated:** November 2025  
**Version:** 1.0  
**Maintained By:** DevOps Team
