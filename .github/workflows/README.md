# CI/CD Pipeline Documentation

This directory contains GitHub Actions workflows for automated testing, building, and deployment of the Housemate platform.

## Workflows

### Backend CI/CD (`backend-ci.yml`)

Handles continuous integration and deployment for the Node.js/Express backend API.

#### Triggers
- **Pull Requests**: Runs tests and linting on PRs to `main` or `develop` branches
- **Push to main**: Runs full pipeline including deployment to AWS ECS

#### Jobs

**1. Test and Lint**
- Sets up PostgreSQL and Redis test databases
- Installs dependencies
- Runs ESLint for code quality
- Runs TypeScript type checking
- Executes Jest test suite
- Uploads coverage reports to Codecov

**2. Build and Push Docker Image** (main branch only)
- Builds Docker image from backend/Dockerfile
- Tags with commit SHA and 'latest'
- Pushes to Amazon ECR

**3. Deploy to AWS ECS** (main branch only)
- Downloads current ECS task definition
- Updates task definition with new image
- Deploys to ECS cluster
- Waits for service stability

#### Required Secrets
- `AWS_ACCESS_KEY_ID`: AWS credentials for ECR and ECS access
- `AWS_SECRET_ACCESS_KEY`: AWS secret key

#### Environment Variables
- `AWS_REGION`: us-east-1
- `ECR_REPOSITORY`: housemate-backend
- `ECS_SERVICE`: housemate-backend-service
- `ECS_CLUSTER`: housemate-cluster
- `ECS_TASK_DEFINITION`: housemate-backend-task

### Mobile CI/CD (`mobile-ci.yml`)

Handles continuous integration and deployment for the React Native mobile app using Expo EAS Build.

#### Triggers
- **Pull Requests**: Runs tests and linting on PRs to `main` or `develop` branches
- **Push to main/develop**: Runs full pipeline including builds and submissions

#### Jobs

**1. Test and Lint**
- Installs dependencies
- Runs ESLint for code quality
- Runs TypeScript type checking
- Executes Jest test suite
- Uploads coverage reports to Codecov

**2. Build iOS Beta** (main/develop branches only)
- Builds iOS app using EAS Build with 'beta' profile
- Submits build to Expo servers (non-blocking)

**3. Build Android Beta** (main/develop branches only)
- Builds Android AAB using EAS Build with 'beta' profile
- Submits build to Expo servers (non-blocking)

**4. Submit iOS to TestFlight** (main branch only)
- Waits for iOS build completion
- Submits latest build to Apple TestFlight

**5. Submit Android to Google Play** (main branch only)
- Waits for Android build completion
- Submits latest build to Google Play Internal Testing track

#### Required Secrets
- `EXPO_TOKEN`: Expo authentication token (get from `expo login`)
- `APPLE_ID`: Apple Developer account email
- `ASC_APP_ID`: App Store Connect app ID
- `APPLE_TEAM_ID`: Apple Developer Team ID
- `ASC_API_KEY_ISSUER_ID`: App Store Connect API key issuer ID
- `ASC_API_KEY_ID`: App Store Connect API key ID

## Setup Instructions

### Backend Setup

1. **Create AWS Resources**
   ```bash
   # Create ECR repository
   aws ecr create-repository --repository-name housemate-backend --region us-east-1
   
   # Create ECS cluster (if not exists)
   aws ecs create-cluster --cluster-name housemate-cluster --region us-east-1
   ```

2. **Configure GitHub Secrets**
   - Go to repository Settings → Secrets and variables → Actions
   - Add `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`

3. **Create ECS Task Definition**
   - Use the CloudFormation template in `backend/infrastructure/cloudformation/main-stack.yml`
   - Or manually create task definition named `housemate-backend-task`

4. **Update Environment Variables** (if needed)
   - Edit the `env` section in `backend-ci.yml` to match your AWS setup

### Mobile Setup

1. **Install EAS CLI**
   ```bash
   npm install -g eas-cli
   ```

2. **Login to Expo**
   ```bash
   eas login
   ```

3. **Configure EAS Project**
   ```bash
   cd mobile
   eas build:configure
   ```

4. **Get Expo Token**
   ```bash
   eas whoami
   # Then get token from: https://expo.dev/accounts/[username]/settings/access-tokens
   ```

5. **Configure GitHub Secrets**
   - Add `EXPO_TOKEN` from step 4
   - For iOS TestFlight:
     - `APPLE_ID`: Your Apple Developer email
     - `ASC_APP_ID`: From App Store Connect
     - `APPLE_TEAM_ID`: From Apple Developer account
     - `ASC_API_KEY_ISSUER_ID`: Create API key in App Store Connect
     - `ASC_API_KEY_ID`: From the same API key
   - For Android Google Play:
     - Create service account in Google Cloud Console
     - Download JSON key and add as repository secret

6. **Configure App Store Connect**
   - Create app in App Store Connect
   - Enable TestFlight
   - Add internal testers

7. **Configure Google Play Console**
   - Create app in Google Play Console
   - Set up internal testing track
   - Add internal testers

## EAS Build Profiles

The mobile app uses the following EAS build profiles (defined in `mobile/eas.json`):

- **development**: Development builds with Expo Dev Client
- **preview**: Internal distribution builds (APK for Android)
- **production**: Production builds (AAB for Android, App Store for iOS)
- **beta**: Beta testing builds with auto-increment version numbers

## Testing Locally

### Backend
```bash
cd backend
npm install
npm run lint
npm run test
docker build -t housemate-backend .
```

### Mobile
```bash
cd mobile
npm install
npm run lint
npm run type-check
npm run test
eas build --platform ios --profile beta --local
```

## Monitoring Builds

- **Backend**: Check GitHub Actions tab for workflow runs
- **Mobile**: 
  - GitHub Actions for test results
  - Expo dashboard (https://expo.dev) for build status
  - TestFlight for iOS beta distribution
  - Google Play Console for Android internal testing

## Troubleshooting

### Backend Issues

**Docker build fails**
- Check Dockerfile syntax
- Ensure all dependencies are in package.json
- Verify build context includes necessary files

**ECS deployment fails**
- Verify task definition exists
- Check ECS service configuration
- Ensure IAM permissions are correct
- Review CloudWatch logs

### Mobile Issues

**EAS build fails**
- Check eas.json configuration
- Verify Expo token is valid
- Review build logs in Expo dashboard
- Ensure app.json has correct bundle identifiers

**TestFlight submission fails**
- Verify Apple credentials are correct
- Check App Store Connect API key permissions
- Ensure app exists in App Store Connect
- Review submission logs

**Google Play submission fails**
- Verify service account has correct permissions
- Check package name matches Google Play Console
- Ensure internal testing track is set up
- Review submission logs

## Best Practices

1. **Always run tests locally** before pushing
2. **Use feature branches** and create PRs for code review
3. **Monitor build times** and optimize if needed
4. **Keep secrets secure** - never commit credentials
5. **Review deployment logs** after each release
6. **Test beta builds** before promoting to production
7. **Use semantic versioning** for releases
8. **Document breaking changes** in PR descriptions

## Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [AWS ECS Documentation](https://docs.aws.amazon.com/ecs/)
- [Expo EAS Build Documentation](https://docs.expo.dev/build/introduction/)
- [TestFlight Documentation](https://developer.apple.com/testflight/)
- [Google Play Console Documentation](https://support.google.com/googleplay/android-developer/)
