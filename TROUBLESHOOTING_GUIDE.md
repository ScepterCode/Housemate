# Troubleshooting Guide

## Overview

This guide provides solutions to common issues encountered in the Housemate application, covering both backend and mobile app problems.

## Table of Contents

1. [Backend Issues](#backend-issues)
2. [Mobile App Issues](#mobile-app-issues)
3. [Database Issues](#database-issues)
4. [AWS Infrastructure Issues](#aws-infrastructure-issues)
5. [Third-Party Integration Issues](#third-party-integration-issues)
6. [Performance Issues](#performance-issues)
7. [Security Issues](#security-issues)

## Backend Issues

### API Not Responding

**Symptoms:**
- API requests timeout
- Health check endpoint returns 503
- No response from server

**Diagnosis:**
```bash
# Check if service is running
curl https://api.housemate.app/health

# Check ECS service status
aws ecs describe-services --cluster housemate-cluster --services housemate-api

# Check EC2 instance status
aws ec2 describe-instances --instance-ids i-xxx

# View recent logs
aws logs tail /aws/housemate/api --follow
```

**Solutions:**

1. **Service Not Running:**
   ```bash
   # Restart ECS service
   aws ecs update-service --cluster housemate-cluster --service housemate-api --force-new-deployment
   
   # Or restart Docker container on EC2
   ssh ec2-user@instance-ip
   docker restart housemate-api
   ```

2. **Out of Memory:**
   ```bash
   # Increase task memory in ECS task definition
   # Or increase EC2 instance size
   ```

3. **Database Connection Issues:**
   - Check database connectivity (see Database Issues section)
   - Verify connection pool settings
   - Check security group rules

### High Error Rate

**Symptoms:**
- CloudWatch alarms triggered
- Sentry showing many errors
- Users reporting failures

**Diagnosis:**
```bash
# Check error logs
aws logs filter-pattern /aws/housemate/api --filter-pattern "ERROR"

# Check Sentry dashboard
# View error frequency and types

# Check API metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/ApplicationELB \
  --metric-name HTTPCode_Target_5XX_Count \
  --start-time 2025-11-23T00:00:00Z \
  --end-time 2025-11-23T23:59:59Z \
  --period 3600 \
  --statistics Sum
```

**Solutions:**

1. **Database Errors:**
   - Check database connection pool
   - Verify query performance
   - Check for deadlocks

2. **External API Failures:**
   - Check Google Maps API quota
   - Verify AWS service status
   - Implement circuit breaker pattern

3. **Code Errors:**
   - Review recent deployments
   - Check Sentry for stack traces
   - Rollback if necessary

### Slow Response Times

**Symptoms:**
- API requests taking > 1 second
- CloudWatch alarms for slow responses
- Users reporting lag

**Diagnosis:**
```bash
# Check response time metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/ApplicationELB \
  --metric-name TargetResponseTime \
  --start-time 2025-11-23T00:00:00Z \
  --end-time 2025-11-23T23:59:59Z \
  --period 300 \
  --statistics Average

# Check database query performance
# Connect to database and run:
SELECT query, mean_exec_time, calls
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;
```

**Solutions:**

1. **Slow Database Queries:**
   ```sql
   -- Add missing indexes
   CREATE INDEX idx_listings_location ON listings USING GIST(location);
   
   -- Analyze query plans
   EXPLAIN ANALYZE SELECT * FROM listings WHERE ...;
   ```

2. **Cache Misses:**
   ```bash
   # Check Redis connection
   redis-cli -h prod-cache.elasticache.amazonaws.com ping
   
   # Check cache hit rate
   redis-cli -h prod-cache.elasticache.amazonaws.com info stats
   ```

3. **High CPU Usage:**
   - Scale up instances
   - Optimize code
   - Enable auto-scaling

## Mobile App Issues

### App Crashes on Launch

**Symptoms:**
- App closes immediately after opening
- Crash reports in Sentry
- Users unable to use app

**Diagnosis:**
```bash
# Check Sentry for crash reports
# Look for common crash patterns

# Check app logs (if available)
# iOS: Xcode Console
# Android: adb logcat
```

**Solutions:**

1. **JavaScript Error:**
   - Check Sentry for error details
   - Verify recent code changes
   - Test on affected device/OS version

2. **Native Module Issue:**
   - Rebuild app
   - Clear cache: `expo start -c`
   - Reinstall dependencies

3. **Memory Issue:**
   - Optimize image loading
   - Reduce memory usage
   - Test on low-end devices

### Push Notifications Not Working

**Symptoms:**
- Users not receiving notifications
- Notifications delayed
- Notifications not opening app

**Diagnosis:**
```bash
# Check notification service logs
aws logs tail /aws/housemate/api --filter-pattern "notification"

# Verify device token registration
# Check database for push_tokens table

# Test notification sending
curl -X POST https://api.housemate.app/api/v1/test/send-notification \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{"userId": "usr_abc123", "message": "Test notification"}'
```

**Solutions:**

1. **Permissions Not Granted:**
   - Prompt user to enable notifications
   - Check Settings > Notifications

2. **Token Not Registered:**
   - Re-register for push notifications
   - Verify token sent to backend

3. **AWS SNS Issues:**
   - Check SNS topic configuration
   - Verify platform application settings
   - Check delivery logs

### Video Playback Issues

**Symptoms:**
- Videos not loading
- Playback stutters
- Video player crashes

**Diagnosis:**
```bash
# Check video URL accessibility
curl -I https://cdn.housemate.app/videos/lst_def456.mp4

# Check CloudFront distribution
aws cloudfront get-distribution --id <distribution-id>

# Check video processing logs
aws logs tail /aws/lambda/housemate-video-processor
```

**Solutions:**

1. **Video Not Processed:**
   - Check Lambda function logs
   - Verify S3 trigger configuration
   - Manually trigger processing

2. **Network Issues:**
   - Test on different network
   - Check CDN configuration
   - Verify CORS settings

3. **Format Issues:**
   - Verify video codec (H.264)
   - Check video resolution
   - Re-encode if necessary

### Login/Authentication Issues

**Symptoms:**
- Cannot log in
- Token expired errors
- Session not persisting

**Diagnosis:**
```bash
# Test login endpoint
curl -X POST https://api.housemate.app/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "TestPass123!"}'

# Check JWT token validity
# Decode token at jwt.io

# Check AsyncStorage
# Use React Native Debugger
```

**Solutions:**

1. **Invalid Credentials:**
   - Verify email and password
   - Check if email is verified
   - Reset password if needed

2. **Token Expired:**
   - Tokens expire after 24 hours
   - Implement token refresh
   - Re-login required

3. **Storage Issues:**
   - Clear AsyncStorage
   - Reinstall app
   - Check storage permissions

## Database Issues

### Connection Pool Exhausted

**Symptoms:**
- "Too many connections" errors
- API requests timing out
- Database refusing connections

**Diagnosis:**
```sql
-- Check current connections
SELECT count(*) FROM pg_stat_activity;

-- Check connection limit
SHOW max_connections;

-- View active queries
SELECT pid, usename, application_name, state, query
FROM pg_stat_activity
WHERE state != 'idle';
```

**Solutions:**

1. **Increase Pool Size:**
   ```javascript
   // backend/src/config/database.ts
   const pool = new Pool({
     max: 20, // Increase from 10
     idleTimeoutMillis: 30000,
   });
   ```

2. **Close Idle Connections:**
   ```sql
   -- Kill idle connections
   SELECT pg_terminate_backend(pid)
   FROM pg_stat_activity
   WHERE state = 'idle'
   AND state_change < current_timestamp - INTERVAL '5 minutes';
   ```

3. **Optimize Queries:**
   - Use connection pooling properly
   - Close connections after use
   - Implement query timeout

### Slow Queries

**Symptoms:**
- API endpoints timing out
- Database CPU at 100%
- Long-running queries

**Diagnosis:**
```sql
-- Find slow queries
SELECT query, mean_exec_time, calls
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;

-- Check for missing indexes
SELECT schemaname, tablename, attname, n_distinct, correlation
FROM pg_stats
WHERE schemaname = 'public'
ORDER BY n_distinct DESC;

-- Check table sizes
SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename))
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

**Solutions:**

1. **Add Indexes:**
   ```sql
   -- Add missing indexes
   CREATE INDEX idx_listings_status ON listings(status);
   CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
   CREATE INDEX idx_profiles_budget ON profiles(budget_min, budget_max);
   ```

2. **Optimize Queries:**
   ```sql
   -- Use EXPLAIN ANALYZE
   EXPLAIN ANALYZE SELECT * FROM listings WHERE ...;
   
   -- Rewrite inefficient queries
   -- Use JOINs instead of subqueries
   -- Limit result sets
   ```

3. **Vacuum and Analyze:**
   ```sql
   -- Vacuum tables
   VACUUM ANALYZE listings;
   VACUUM ANALYZE profiles;
   VACUUM ANALYZE messages;
   ```

### Database Disk Full

**Symptoms:**
- Write operations failing
- "No space left on device" errors
- Database refusing connections

**Diagnosis:**
```bash
# Check RDS storage
aws rds describe-db-instances \
  --db-instance-identifier housemate-prod-db \
  --query 'DBInstances[0].AllocatedStorage'

# Check CloudWatch metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/RDS \
  --metric-name FreeStorageSpace \
  --dimensions Name=DBInstanceIdentifier,Value=housemate-prod-db \
  --start-time 2025-11-23T00:00:00Z \
  --end-time 2025-11-23T23:59:59Z \
  --period 3600 \
  --statistics Average
```

**Solutions:**

1. **Increase Storage:**
   ```bash
   aws rds modify-db-instance \
     --db-instance-identifier housemate-prod-db \
     --allocated-storage 200 \
     --apply-immediately
   ```

2. **Clean Up Data:**
   ```sql
   -- Delete old data
   DELETE FROM messages WHERE created_at < NOW() - INTERVAL '90 days';
   DELETE FROM match_interactions WHERE created_at < NOW() - INTERVAL '180 days';
   
   -- Vacuum to reclaim space
   VACUUM FULL;
   ```

3. **Archive Old Data:**
   - Export old data to S3
   - Delete from database
   - Keep backups

## AWS Infrastructure Issues

### S3 Upload Failures

**Symptoms:**
- Photo/video uploads failing
- "Access Denied" errors
- Timeout errors

**Diagnosis:**
```bash
# Test S3 access
aws s3 ls s3://housemate-prod-photos

# Check bucket policy
aws s3api get-bucket-policy --bucket housemate-prod-photos

# Check IAM permissions
aws iam get-role-policy --role-name housemate-api-role --policy-name S3Access

# Test upload
aws s3 cp test.jpg s3://housemate-prod-photos/test.jpg
```

**Solutions:**

1. **Permission Issues:**
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": [
           "s3:PutObject",
           "s3:GetObject",
           "s3:DeleteObject"
         ],
         "Resource": "arn:aws:s3:::housemate-prod-photos/*"
       }
     ]
   }
   ```

2. **CORS Issues:**
   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
       "AllowedOrigins": ["https://housemate.app"],
       "ExposeHeaders": ["ETag"]
     }
   ]
   ```

3. **Size Limit:**
   - Check file size limits
   - Implement chunked upload
   - Use multipart upload for large files

### Lambda Function Timeout

**Symptoms:**
- Video processing not completing
- Lambda timeout errors
- Videos not appearing after upload

**Diagnosis:**
```bash
# Check Lambda logs
aws logs tail /aws/lambda/housemate-video-processor --follow

# Check function configuration
aws lambda get-function-configuration \
  --function-name housemate-video-processor

# Check execution duration
aws cloudwatch get-metric-statistics \
  --namespace AWS/Lambda \
  --metric-name Duration \
  --dimensions Name=FunctionName,Value=housemate-video-processor \
  --start-time 2025-11-23T00:00:00Z \
  --end-time 2025-11-23T23:59:59Z \
  --period 3600 \
  --statistics Average,Maximum
```

**Solutions:**

1. **Increase Timeout:**
   ```bash
   aws lambda update-function-configuration \
     --function-name housemate-video-processor \
     --timeout 600
   ```

2. **Increase Memory:**
   ```bash
   aws lambda update-function-configuration \
     --function-name housemate-video-processor \
     --memory-size 2048
   ```

3. **Optimize Processing:**
   - Use lower video quality
   - Process in chunks
   - Use Step Functions for long processes

## Third-Party Integration Issues

### Google Maps API Errors

**Symptoms:**
- Commute times not displaying
- "API key invalid" errors
- Quota exceeded errors

**Diagnosis:**
```bash
# Test API key
curl "https://maps.googleapis.com/maps/api/distancematrix/json?origins=40.7308,-73.9973&destinations=40.7589,-73.9851&key=YOUR_API_KEY"

# Check quota usage
# Visit Google Cloud Console > APIs & Services > Dashboard
```

**Solutions:**

1. **Invalid API Key:**
   - Verify API key in environment variables
   - Check API key restrictions
   - Regenerate key if necessary

2. **Quota Exceeded:**
   - Increase quota in Google Cloud Console
   - Implement better caching
   - Reduce API calls

3. **API Not Enabled:**
   - Enable Distance Matrix API
   - Enable Geocoding API
   - Enable Places API

### Email Delivery Issues

**Symptoms:**
- Verification emails not received
- Notification emails delayed
- Emails in spam folder

**Diagnosis:**
```bash
# Check SES sending statistics
aws ses get-send-statistics

# Check bounce and complaint rates
aws ses get-account-sending-enabled

# Test email sending
aws ses send-email \
  --from noreply@housemate.app \
  --to test@example.com \
  --subject "Test Email" \
  --text "This is a test"
```

**Solutions:**

1. **Domain Not Verified:**
   ```bash
   # Verify domain
   aws ses verify-domain-identity --domain housemate.app
   
   # Add DNS records as instructed
   ```

2. **High Bounce Rate:**
   - Clean email list
   - Implement double opt-in
   - Monitor bounce notifications

3. **Spam Issues:**
   - Configure SPF, DKIM, DMARC
   - Improve email content
   - Use reputable sending domain

## Performance Issues

### High API Latency

**Symptoms:**
- Slow response times
- Users reporting lag
- Timeout errors

**Diagnosis:**
```bash
# Check API response times
aws cloudwatch get-metric-statistics \
  --namespace AWS/ApplicationELB \
  --metric-name TargetResponseTime \
  --start-time 2025-11-23T00:00:00Z \
  --end-time 2025-11-23T23:59:59Z \
  --period 300 \
  --statistics Average,Maximum

# Profile API endpoints
# Use New Relic, DataDog, or similar

# Check database performance
# See Database Issues section
```

**Solutions:**

1. **Enable Caching:**
   ```javascript
   // Implement Redis caching
   const cached = await redis.get(cacheKey);
   if (cached) return JSON.parse(cached);
   
   const data = await fetchData();
   await redis.setex(cacheKey, 3600, JSON.stringify(data));
   return data;
   ```

2. **Optimize Queries:**
   - Add database indexes
   - Use query result caching
   - Implement pagination

3. **Scale Infrastructure:**
   - Increase instance size
   - Add more instances
   - Enable auto-scaling

### Mobile App Lag

**Symptoms:**
- Slow screen transitions
- Choppy scrolling
- UI freezes

**Diagnosis:**
```javascript
// Use React Native Performance Monitor
// Enable in development mode

// Profile with React DevTools
// Check for unnecessary re-renders

// Use Flipper for debugging
```

**Solutions:**

1. **Optimize Lists:**
   ```javascript
   // Use FlashList instead of FlatList
   import { FlashList } from '@shopify/flash-list';
   
   <FlashList
     data={items}
     renderItem={renderItem}
     estimatedItemSize={100}
   />
   ```

2. **Optimize Images:**
   ```javascript
   // Use react-native-fast-image
   import FastImage from 'react-native-fast-image';
   
   <FastImage
     source={{ uri: imageUrl }}
     resizeMode={FastImage.resizeMode.cover}
   />
   ```

3. **Reduce Re-renders:**
   ```javascript
   // Use React.memo
   const MemoizedComponent = React.memo(Component);
   
   // Use useMemo and useCallback
   const memoizedValue = useMemo(() => computeExpensiveValue(a, b), [a, b]);
   const memoizedCallback = useCallback(() => doSomething(a, b), [a, b]);
   ```

## Security Issues

### Suspected Security Breach

**Symptoms:**
- Unusual API activity
- Unauthorized access attempts
- Data anomalies

**Immediate Actions:**

1. **Isolate Affected Systems:**
   ```bash
   # Disable compromised user accounts
   # Revoke API keys
   # Block suspicious IP addresses
   ```

2. **Review Logs:**
   ```bash
   # Check CloudWatch logs
   aws logs filter-pattern /aws/housemate/api --filter-pattern "401|403"
   
   # Check access logs
   aws s3 cp s3://housemate-logs/access-logs/ . --recursive
   ```

3. **Notify Stakeholders:**
   - Security team
   - Management
   - Affected users (if necessary)

4. **Preserve Evidence:**
   - Take snapshots
   - Export logs
   - Document timeline

### Rate Limiting Not Working

**Symptoms:**
- API abuse
- High request volume from single IP
- DDoS attack

**Diagnosis:**
```bash
# Check rate limit configuration
# Review express-rate-limit settings

# Check CloudWatch metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/ApplicationELB \
  --metric-name RequestCount \
  --start-time 2025-11-23T00:00:00Z \
  --end-time 2025-11-23T23:59:59Z \
  --period 60 \
  --statistics Sum
```

**Solutions:**

1. **Enable WAF:**
   ```bash
   # Create WAF web ACL
   aws wafv2 create-web-acl \
     --name housemate-waf \
     --scope REGIONAL \
     --default-action Allow={} \
     --rules file://waf-rules.json
   ```

2. **Implement IP Blocking:**
   ```javascript
   // Block suspicious IPs
   const blockedIPs = ['1.2.3.4', '5.6.7.8'];
   
   app.use((req, res, next) => {
     if (blockedIPs.includes(req.ip)) {
       return res.status(403).json({ error: 'Forbidden' });
     }
     next();
   });
   ```

3. **Use CloudFlare:**
   - Add CloudFlare in front of API
   - Enable DDoS protection
   - Configure rate limiting rules

## Getting Help

### Support Channels

- **Documentation**: https://docs.housemate.app
- **Support Email**: support@housemate.app
- **Slack**: #engineering-support
- **On-Call**: [Phone Number]

### Escalation Process

1. **Level 1**: Check this troubleshooting guide
2. **Level 2**: Contact on-call engineer
3. **Level 3**: Escalate to engineering lead
4. **Level 4**: Contact AWS support (if infrastructure issue)

### Useful Resources

- [AWS Documentation](https://docs.aws.amazon.com/)
- [React Native Debugging](https://reactnative.dev/docs/debugging)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Redis Documentation](https://redis.io/documentation)

---

**Last Updated:** November 2025  
**Version:** 1.0  
**Maintained By:** Engineering Team
