# Setup CloudWatch Monitoring for Housemate API
# This script creates CloudWatch dashboards and alarms

param(
    [string]$AwsRegion = "us-east-1"
)

$ErrorActionPreference = "Stop"

# Configuration
$StackName = "housemate-monitoring"
$DashboardFile = "cloudwatch-dashboard.json"
$AlarmsFile = "cloudwatch-alarms.yml"

Write-Host "Setting up CloudWatch monitoring for Housemate API..." -ForegroundColor Green
Write-Host "Region: $AwsRegion"

# Check if AWS CLI is installed
try {
    aws --version | Out-Null
} catch {
    Write-Host "Error: AWS CLI is not installed. Please install it first." -ForegroundColor Red
    exit 1
}

# Create CloudWatch Dashboard
Write-Host "`nCreating CloudWatch dashboard..." -ForegroundColor Yellow
if (Test-Path $DashboardFile) {
    $dashboardContent = Get-Content $DashboardFile -Raw | ConvertFrom-Json
    $dashboardName = $dashboardContent.dashboardName
    $dashboardBody = $dashboardContent.dashboardBody | ConvertTo-Json -Depth 10 -Compress
    
    aws cloudwatch put-dashboard `
        --dashboard-name $dashboardName `
        --dashboard-body $dashboardBody `
        --region $AwsRegion
    
    Write-Host "✓ Dashboard '$dashboardName' created successfully" -ForegroundColor Green
} else {
    Write-Host "Warning: Dashboard file not found: $DashboardFile" -ForegroundColor Yellow
}

# Deploy CloudWatch Alarms using CloudFormation
Write-Host "`nDeploying CloudWatch alarms..." -ForegroundColor Yellow
if (Test-Path $AlarmsFile) {
    aws cloudformation deploy `
        --template-file $AlarmsFile `
        --stack-name $StackName `
        --region $AwsRegion `
        --capabilities CAPABILITY_IAM `
        --no-fail-on-empty-changeset
    
    Write-Host "✓ Alarms deployed successfully" -ForegroundColor Green
} else {
    Write-Host "Warning: Alarms file not found: $AlarmsFile" -ForegroundColor Yellow
}

# Create Log Groups if they don't exist
Write-Host "`nCreating CloudWatch Log Groups..." -ForegroundColor Yellow
$logGroups = @(
    "/aws/housemate/api",
    "/aws/housemate/lambda/video-processor",
    "/aws/housemate/ml"
)

foreach ($logGroup in $logGroups) {
    $exists = aws logs describe-log-groups --log-group-name-prefix $logGroup --region $AwsRegion 2>$null | ConvertFrom-Json
    
    if ($exists.logGroups | Where-Object { $_.logGroupName -eq $logGroup }) {
        Write-Host "Log group $logGroup already exists"
    } else {
        aws logs create-log-group --log-group-name $logGroup --region $AwsRegion
        Write-Host "✓ Created log group: $logGroup" -ForegroundColor Green
    }
    
    # Set retention policy (30 days)
    try {
        aws logs put-retention-policy `
            --log-group-name $logGroup `
            --retention-in-days 30 `
            --region $AwsRegion 2>$null
    } catch {
        # Ignore errors if retention policy already set
    }
}

# Create Metric Filters for custom metrics
Write-Host "`nCreating metric filters..." -ForegroundColor Yellow

# API Error Rate Metric Filter
try {
    aws logs put-metric-filter `
        --log-group-name "/aws/housemate/api" `
        --filter-name "APIErrorRate" `
        --filter-pattern '[timestamp, request_id, level=ERROR, ...]' `
        --metric-transformations "metricName=APIErrors,metricNamespace=Housemate/API,metricValue=1,defaultValue=0" `
        --region $AwsRegion 2>$null
} catch {}

# API Response Time Metric Filter
try {
    aws logs put-metric-filter `
        --log-group-name "/aws/housemate/api" `
        --filter-name "APIResponseTime" `
        --filter-pattern '[timestamp, request_id, level, type=api_metrics, ..., responseTime]' `
        --metric-transformations "metricName=ResponseTime,metricNamespace=Housemate/API,metricValue=`$responseTime,unit=Milliseconds" `
        --region $AwsRegion 2>$null
} catch {}

# ML Model Latency Metric Filter
try {
    aws logs put-metric-filter `
        --log-group-name "/aws/housemate/api" `
        --filter-name "MLModelLatency" `
        --filter-pattern '[timestamp, request_id, level, type=ml_metrics, ..., latency]' `
        --metric-transformations "metricName=MLLatency,metricNamespace=Housemate/ML,metricValue=`$latency,unit=Milliseconds" `
        --region $AwsRegion 2>$null
} catch {}

Write-Host "✓ Metric filters created" -ForegroundColor Green

# Output dashboard URL
$dashboardUrl = "https://console.aws.amazon.com/cloudwatch/home?region=$AwsRegion#dashboards:name=$dashboardName"
Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "Monitoring setup complete!" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Dashboard URL: $dashboardUrl" -ForegroundColor Yellow
Write-Host ""
Write-Host "Next steps:"
Write-Host "1. Verify the dashboard in CloudWatch console"
Write-Host "2. Subscribe to the SNS topic for alerts"
Write-Host "3. Test alarms by triggering threshold conditions"
Write-Host ""
