# CI/CD Setup Script for Housemate Platform (PowerShell)
# This script helps configure the CI/CD pipeline

$ErrorActionPreference = "Stop"

Write-Host "🚀 Housemate CI/CD Setup" -ForegroundColor Cyan
Write-Host "========================" -ForegroundColor Cyan
Write-Host ""

# Function to print colored output
function Print-Success {
    param([string]$Message)
    Write-Host "✓ $Message" -ForegroundColor Green
}

function Print-Error {
    param([string]$Message)
    Write-Host "✗ $Message" -ForegroundColor Red
}

function Print-Warning {
    param([string]$Message)
    Write-Host "⚠ $Message" -ForegroundColor Yellow
}

function Print-Info {
    param([string]$Message)
    Write-Host "ℹ $Message" -ForegroundColor Cyan
}

# Check if required tools are installed
function Check-Requirements {
    Write-Host "Checking requirements..."
    
    if (-not (Get-Command aws -ErrorAction SilentlyContinue)) {
        Print-Error "AWS CLI not found. Please install it first."
        exit 1
    }
    Print-Success "AWS CLI found"
    
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
        Print-Error "Node.js not found. Please install it first."
        exit 1
    }
    Print-Success "Node.js found"
    
    if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
        Print-Error "npm not found. Please install it first."
        exit 1
    }
    Print-Success "npm found"
    
    Write-Host ""
}

# Setup AWS resources for backend
function Setup-BackendAWS {
    Write-Host "Setting up AWS resources for backend..."
    
    $AWS_REGION = Read-Host "Enter AWS region (default: us-east-1)"
    if ([string]::IsNullOrWhiteSpace($AWS_REGION)) {
        $AWS_REGION = "us-east-1"
    }
    
    $ECR_REPO = Read-Host "Enter ECR repository name (default: housemate-backend)"
    if ([string]::IsNullOrWhiteSpace($ECR_REPO)) {
        $ECR_REPO = "housemate-backend"
    }
    
    # Create ECR repository
    Print-Info "Creating ECR repository..."
    try {
        aws ecr describe-repositories --repository-names $ECR_REPO --region $AWS_REGION 2>$null
        Print-Warning "ECR repository already exists"
    }
    catch {
        aws ecr create-repository --repository-name $ECR_REPO --region $AWS_REGION
        Print-Success "ECR repository created"
    }
    
    # Create ECS cluster
    $ECS_CLUSTER = Read-Host "Enter ECS cluster name (default: housemate-cluster)"
    if ([string]::IsNullOrWhiteSpace($ECS_CLUSTER)) {
        $ECS_CLUSTER = "housemate-cluster"
    }
    
    Print-Info "Creating ECS cluster..."
    try {
        $clusterInfo = aws ecs describe-clusters --clusters $ECS_CLUSTER --region $AWS_REGION | ConvertFrom-Json
        if ($clusterInfo.clusters[0].status -eq "ACTIVE") {
            Print-Warning "ECS cluster already exists"
        }
    }
    catch {
        aws ecs create-cluster --cluster-name $ECS_CLUSTER --region $AWS_REGION
        Print-Success "ECS cluster created"
    }
    
    Write-Host ""
    Print-Success "Backend AWS setup complete!"
    Write-Host ""
    Print-Info "Add these secrets to GitHub:"
    Write-Host "  - AWS_ACCESS_KEY_ID"
    Write-Host "  - AWS_SECRET_ACCESS_KEY"
    Write-Host ""
}

# Setup Expo EAS for mobile
function Setup-MobileEAS {
    Write-Host "Setting up Expo EAS for mobile..."
    
    if (-not (Get-Command eas -ErrorAction SilentlyContinue)) {
        Print-Info "Installing EAS CLI..."
        npm install -g eas-cli
        Print-Success "EAS CLI installed"
    }
    else {
        Print-Success "EAS CLI already installed"
    }
    
    Print-Info "Please run the following commands manually:"
    Write-Host ""
    Write-Host "  cd mobile"
    Write-Host "  eas login"
    Write-Host "  eas build:configure"
    Write-Host ""
    Print-Info "Then get your Expo token from:"
    Write-Host "  https://expo.dev/accounts/[username]/settings/access-tokens"
    Write-Host ""
    Print-Info "Add these secrets to GitHub:"
    Write-Host "  - EXPO_TOKEN"
    Write-Host "  - APPLE_ID (for iOS)"
    Write-Host "  - ASC_APP_ID (for iOS)"
    Write-Host "  - APPLE_TEAM_ID (for iOS)"
    Write-Host "  - ASC_API_KEY_ISSUER_ID (for iOS)"
    Write-Host "  - ASC_API_KEY_ID (for iOS)"
    Write-Host ""
}

# Configure GitHub secrets
function Show-GitHubSecretsConfig {
    Write-Host "GitHub Secrets Configuration" -ForegroundColor Cyan
    Write-Host "============================" -ForegroundColor Cyan
    Write-Host ""
    Print-Info "Go to your GitHub repository:"
    Write-Host "  Settings → Secrets and variables → Actions → New repository secret"
    Write-Host ""
    Print-Info "Required secrets for backend:"
    Write-Host "  - AWS_ACCESS_KEY_ID"
    Write-Host "  - AWS_SECRET_ACCESS_KEY"
    Write-Host ""
    Print-Info "Required secrets for mobile:"
    Write-Host "  - EXPO_TOKEN"
    Write-Host "  - APPLE_ID (iOS only)"
    Write-Host "  - ASC_APP_ID (iOS only)"
    Write-Host "  - APPLE_TEAM_ID (iOS only)"
    Write-Host "  - ASC_API_KEY_ISSUER_ID (iOS only)"
    Write-Host "  - ASC_API_KEY_ID (iOS only)"
    Write-Host ""
}

# Main menu
function Main {
    Check-Requirements
    
    Write-Host "What would you like to set up?"
    Write-Host "1) Backend AWS resources"
    Write-Host "2) Mobile Expo EAS"
    Write-Host "3) Show GitHub secrets configuration"
    Write-Host "4) All of the above"
    Write-Host "5) Exit"
    Write-Host ""
    $choice = Read-Host "Enter your choice (1-5)"
    
    switch ($choice) {
        "1" {
            Setup-BackendAWS
        }
        "2" {
            Setup-MobileEAS
        }
        "3" {
            Show-GitHubSecretsConfig
        }
        "4" {
            Setup-BackendAWS
            Setup-MobileEAS
            Show-GitHubSecretsConfig
        }
        "5" {
            Write-Host "Exiting..."
            exit 0
        }
        default {
            Print-Error "Invalid choice"
            exit 1
        }
    }
    
    Write-Host ""
    Print-Success "Setup complete! 🎉"
    Write-Host ""
    Print-Info "Next steps:"
    Write-Host "  1. Configure GitHub secrets as shown above"
    Write-Host "  2. Push your code to trigger the CI/CD pipeline"
    Write-Host "  3. Monitor builds in GitHub Actions tab"
    Write-Host ""
}

# Run main function
Main
