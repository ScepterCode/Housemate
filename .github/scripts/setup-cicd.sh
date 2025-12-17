#!/bin/bash

# CI/CD Setup Script for Housemate Platform
# This script helps configure the CI/CD pipeline

set -e

echo "🚀 Housemate CI/CD Setup"
echo "========================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_info() {
    echo -e "ℹ $1"
}

# Check if required tools are installed
check_requirements() {
    echo "Checking requirements..."
    
    if ! command -v aws &> /dev/null; then
        print_error "AWS CLI not found. Please install it first."
        exit 1
    fi
    print_success "AWS CLI found"
    
    if ! command -v node &> /dev/null; then
        print_error "Node.js not found. Please install it first."
        exit 1
    fi
    print_success "Node.js found"
    
    if ! command -v npm &> /dev/null; then
        print_error "npm not found. Please install it first."
        exit 1
    fi
    print_success "npm found"
    
    echo ""
}

# Setup AWS resources for backend
setup_backend_aws() {
    echo "Setting up AWS resources for backend..."
    
    read -p "Enter AWS region (default: us-east-1): " AWS_REGION
    AWS_REGION=${AWS_REGION:-us-east-1}
    
    read -p "Enter ECR repository name (default: housemate-backend): " ECR_REPO
    ECR_REPO=${ECR_REPO:-housemate-backend}
    
    # Create ECR repository
    print_info "Creating ECR repository..."
    if aws ecr describe-repositories --repository-names $ECR_REPO --region $AWS_REGION &> /dev/null; then
        print_warning "ECR repository already exists"
    else
        aws ecr create-repository --repository-name $ECR_REPO --region $AWS_REGION
        print_success "ECR repository created"
    fi
    
    # Create ECS cluster
    read -p "Enter ECS cluster name (default: housemate-cluster): " ECS_CLUSTER
    ECS_CLUSTER=${ECS_CLUSTER:-housemate-cluster}
    
    print_info "Creating ECS cluster..."
    if aws ecs describe-clusters --clusters $ECS_CLUSTER --region $AWS_REGION | grep -q "ACTIVE"; then
        print_warning "ECS cluster already exists"
    else
        aws ecs create-cluster --cluster-name $ECS_CLUSTER --region $AWS_REGION
        print_success "ECS cluster created"
    fi
    
    echo ""
    print_success "Backend AWS setup complete!"
    echo ""
    print_info "Add these secrets to GitHub:"
    echo "  - AWS_ACCESS_KEY_ID"
    echo "  - AWS_SECRET_ACCESS_KEY"
    echo ""
}

# Setup Expo EAS for mobile
setup_mobile_eas() {
    echo "Setting up Expo EAS for mobile..."
    
    if ! command -v eas &> /dev/null; then
        print_info "Installing EAS CLI..."
        npm install -g eas-cli
        print_success "EAS CLI installed"
    else
        print_success "EAS CLI already installed"
    fi
    
    print_info "Please run the following commands manually:"
    echo ""
    echo "  cd mobile"
    echo "  eas login"
    echo "  eas build:configure"
    echo ""
    print_info "Then get your Expo token from:"
    echo "  https://expo.dev/accounts/[username]/settings/access-tokens"
    echo ""
    print_info "Add these secrets to GitHub:"
    echo "  - EXPO_TOKEN"
    echo "  - APPLE_ID (for iOS)"
    echo "  - ASC_APP_ID (for iOS)"
    echo "  - APPLE_TEAM_ID (for iOS)"
    echo "  - ASC_API_KEY_ISSUER_ID (for iOS)"
    echo "  - ASC_API_KEY_ID (for iOS)"
    echo ""
}

# Configure GitHub secrets
configure_github_secrets() {
    echo "GitHub Secrets Configuration"
    echo "============================"
    echo ""
    print_info "Go to your GitHub repository:"
    echo "  Settings → Secrets and variables → Actions → New repository secret"
    echo ""
    print_info "Required secrets for backend:"
    echo "  - AWS_ACCESS_KEY_ID"
    echo "  - AWS_SECRET_ACCESS_KEY"
    echo ""
    print_info "Required secrets for mobile:"
    echo "  - EXPO_TOKEN"
    echo "  - APPLE_ID (iOS only)"
    echo "  - ASC_APP_ID (iOS only)"
    echo "  - APPLE_TEAM_ID (iOS only)"
    echo "  - ASC_API_KEY_ISSUER_ID (iOS only)"
    echo "  - ASC_API_KEY_ID (iOS only)"
    echo ""
}

# Main menu
main() {
    check_requirements
    
    echo "What would you like to set up?"
    echo "1) Backend AWS resources"
    echo "2) Mobile Expo EAS"
    echo "3) Show GitHub secrets configuration"
    echo "4) All of the above"
    echo "5) Exit"
    echo ""
    read -p "Enter your choice (1-5): " choice
    
    case $choice in
        1)
            setup_backend_aws
            ;;
        2)
            setup_mobile_eas
            ;;
        3)
            configure_github_secrets
            ;;
        4)
            setup_backend_aws
            setup_mobile_eas
            configure_github_secrets
            ;;
        5)
            echo "Exiting..."
            exit 0
            ;;
        *)
            print_error "Invalid choice"
            exit 1
            ;;
    esac
    
    echo ""
    print_success "Setup complete! 🎉"
    echo ""
    print_info "Next steps:"
    echo "  1. Configure GitHub secrets as shown above"
    echo "  2. Push your code to trigger the CI/CD pipeline"
    echo "  3. Monitor builds in GitHub Actions tab"
    echo ""
}

# Run main function
main
