# CI/CD Status

## Build Status

### Backend
[![Backend CI/CD](https://github.com/YOUR_USERNAME/YOUR_REPO/actions/workflows/backend-ci.yml/badge.svg)](https://github.com/YOUR_USERNAME/YOUR_REPO/actions/workflows/backend-ci.yml)

### Mobile
[![Mobile CI/CD](https://github.com/YOUR_USERNAME/YOUR_REPO/actions/workflows/mobile-ci.yml/badge.svg)](https://github.com/YOUR_USERNAME/YOUR_REPO/actions/workflows/mobile-ci.yml)

## Latest Deployments

### Backend API
- **Environment**: Production
- **Cluster**: housemate-cluster
- **Service**: housemate-backend-service
- **Region**: us-east-1

### Mobile Apps
- **iOS**: TestFlight Beta
- **Android**: Google Play Internal Testing

## Quick Links

- [GitHub Actions](https://github.com/YOUR_USERNAME/YOUR_REPO/actions)
- [AWS ECS Console](https://console.aws.amazon.com/ecs)
- [Expo Dashboard](https://expo.dev)
- [TestFlight](https://appstoreconnect.apple.com/apps)
- [Google Play Console](https://play.google.com/console)

## Setup Instructions

See [Workflows README](.github/workflows/README.md) for detailed setup instructions.

## Monitoring

### Backend Metrics
- API Response Time: < 500ms (p90)
- Error Rate: < 1%
- Uptime: 99.9%

### Mobile Metrics
- Build Success Rate: > 95%
- Crash-Free Rate: > 99%
- App Store Rating: Target 4.5+

## Troubleshooting

If builds are failing, check:
1. GitHub Actions logs
2. AWS CloudWatch logs (backend)
3. Expo build logs (mobile)
4. Secrets configuration

For detailed troubleshooting, see the [Workflows README](.github/workflows/README.md#troubleshooting).
