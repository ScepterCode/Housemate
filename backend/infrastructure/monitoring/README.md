# Housemate API Monitoring

This directory contains CloudWatch monitoring configuration for the Housemate API, including dashboards, alarms, and setup scripts.

## Overview

The monitoring setup includes:

- **CloudWatch Dashboard**: Visual representation of API metrics, database performance, cache hit rates, and ML model performance
- **CloudWatch Alarms**: Automated alerts for critical issues (high error rates, slow response times, resource exhaustion)
- **Log Groups**: Centralized logging for API, Lambda functions, and ML services
- **Metric Filters**: Custom metrics extracted from logs for detailed monitoring

## Prerequisites

- AWS CLI installed and configured
- Appropriate AWS permissions (CloudWatch, CloudFormation, SNS)
- For bash script: `jq` installed (optional but recommended)

## Quick Start

### Linux/Mac

```bash
cd backend/infrastructure/monitoring
chmod +x setup-monitoring.sh
./setup-monitoring.sh
```

### Windows (PowerShell)

```powershell
cd backend\infrastructure\monitoring
.\setup-monitoring.ps1
```

### Custom AWS Region

```bash
# Linux/Mac
AWS_REGION=us-west-2 ./setup-monitoring.sh

# Windows
.\setup-monitoring.ps1 -AwsRegion us-west-2
```

## Dashboard Metrics

### API Load Balancer Metrics
- Request count
- Target response time (average)
- HTTP 2XX, 4XX, 5XX counts

### Database Performance
- CPU utilization
- Database connections
- Freeable memory
- Read/write latency

### Redis Cache Performance
- CPU utilization
- Cache hits and misses
- Network bytes in/out

### Custom Metrics from Logs
- API response times by endpoint
- Error distribution by status code
- Top user actions
- ML model performance (latency, accuracy)

### EC2 Instance Metrics
- CPU utilization
- Network in/out
- Disk read/write bytes

## CloudWatch Alarms

### Critical Alarms

1. **High Error Rate** (`Housemate-API-HighErrorRate`)
   - Triggers when 5XX errors exceed 5% for 5 minutes
   - Action: SNS notification

2. **Slow Response Time** (`Housemate-API-SlowResponseTime`)
   - Triggers when p95 response time exceeds 1 second for 5 minutes
   - Action: SNS notification

3. **High CPU Utilization** (`Housemate-API-HighCPU`)
   - Triggers when EC2 CPU exceeds 80% for 10 minutes
   - Action: SNS notification

4. **Database Connection Pool Exhaustion** (`Housemate-DB-HighConnections`)
   - Triggers when connections exceed 80% of max
   - Action: SNS notification

### Warning Alarms

5. **Redis High CPU** (`Housemate-Redis-HighCPU`)
   - Triggers when Redis CPU exceeds 75% for 5 minutes

6. **Low Cache Hit Rate** (`Housemate-Redis-LowCacheHitRate`)
   - Triggers when cache hit rate falls below 70%

7. **Database High CPU** (`Housemate-DB-HighCPU`)
   - Triggers when database CPU exceeds 80% for 10 minutes

8. **Low Freeable Memory** (`Housemate-DB-LowMemory`)
   - Triggers when RDS freeable memory falls below 500MB

## Alert Configuration

Alerts are sent via SNS topic: `Housemate-API-Alerts`

### Subscribe to Alerts

```bash
# Email subscription
aws sns subscribe \
  --topic-arn arn:aws:sns:us-east-1:ACCOUNT_ID:Housemate-API-Alerts \
  --protocol email \
  --notification-endpoint your-email@example.com

# Slack webhook (requires Lambda integration)
aws sns subscribe \
  --topic-arn arn:aws:sns:us-east-1:ACCOUNT_ID:Housemate-API-Alerts \
  --protocol lambda \
  --notification-endpoint arn:aws:lambda:us-east-1:ACCOUNT_ID:function:slack-notifier
```

## Log Groups

The following log groups are created:

- `/aws/housemate/api` - API server logs
- `/aws/housemate/lambda/video-processor` - Video processing Lambda logs
- `/aws/housemate/ml` - ML model logs

### Log Retention

All log groups have a 30-day retention policy to manage costs.

## Custom Metrics

### API Metrics
- `Housemate/API/APIErrors` - Count of API errors
- `Housemate/API/ResponseTime` - API response time in milliseconds

### ML Metrics
- `Housemate/ML/MLLatency` - ML model prediction latency

## Querying Logs

### CloudWatch Insights Queries

**Top 10 Slowest Endpoints:**
```
fields @timestamp, endpoint, responseTime
| filter type = "api_metrics"
| sort responseTime desc
| limit 10
```

**Error Rate by Endpoint:**
```
fields @timestamp, endpoint, statusCode
| filter type = "api_metrics" and statusCode >= 400
| stats count(*) as error_count by endpoint
| sort error_count desc
```

**User Action Trends:**
```
fields @timestamp, action, userId
| filter type = "user_action"
| stats count(*) as action_count by action, bin(5m)
```

**ML Model Performance:**
```
fields @timestamp, modelName, latency, accuracy
| filter type = "ml_metrics"
| stats avg(latency) as avg_latency, avg(accuracy) as avg_accuracy by modelName
```

## Monitoring Best Practices

1. **Review Dashboard Daily**: Check for anomalies in traffic patterns, error rates, and performance
2. **Set Up Alert Routing**: Configure SNS to route critical alerts to on-call engineers
3. **Tune Alarm Thresholds**: Adjust thresholds based on actual traffic patterns to reduce false positives
4. **Monitor Costs**: CloudWatch costs can add up; review log retention and metric usage monthly
5. **Create Runbooks**: Document response procedures for each alarm type

## Troubleshooting

### Dashboard Not Showing Data

- Verify that the application is logging to CloudWatch
- Check that log group names match the configuration
- Ensure IAM permissions allow CloudWatch PutLogEvents

### Alarms Not Triggering

- Verify alarm thresholds are appropriate for your traffic
- Check that SNS topic has active subscriptions
- Review alarm history in CloudWatch console

### High CloudWatch Costs

- Reduce log retention period
- Filter logs before sending to CloudWatch
- Use sampling for high-volume metrics
- Archive old logs to S3

## Maintenance

### Update Dashboard

```bash
# Edit cloudwatch-dashboard.json
# Then run:
aws cloudwatch put-dashboard \
  --dashboard-name Housemate-API-Monitoring \
  --dashboard-body file://cloudwatch-dashboard.json
```

### Update Alarms

```bash
# Edit cloudwatch-alarms.yml
# Then run:
aws cloudformation deploy \
  --template-file cloudwatch-alarms.yml \
  --stack-name housemate-monitoring \
  --capabilities CAPABILITY_IAM
```

### Delete Monitoring Stack

```bash
# Delete alarms
aws cloudformation delete-stack --stack-name housemate-monitoring

# Delete dashboard
aws cloudwatch delete-dashboards --dashboard-names Housemate-API-Monitoring

# Delete log groups (optional)
aws logs delete-log-group --log-group-name /aws/housemate/api
```

## Additional Resources

- [CloudWatch Documentation](https://docs.aws.amazon.com/cloudwatch/)
- [CloudWatch Logs Insights Query Syntax](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_QuerySyntax.html)
- [CloudWatch Pricing](https://aws.amazon.com/cloudwatch/pricing/)
