# CI/CD Quick Reference Guide

## 🚀 Quick Commands

### Backend

```bash
# Run tests locally
cd backend
npm test

# Run linting
npm run lint

# Build Docker image
docker build -t housemate-backend .

# Run Docker container locally
docker run -p 3000:3000 housemate-backend
```

### Mobile

```bash
# Run tests locally
cd mobile
npm test

# Run linting
npm run lint

# Type check
npm run type-check

# Build for iOS (local)
eas build --platform ios --profile beta --local

# Build for Android (local)
eas build --platform android --profile beta --local

# Check build status
eas build:list
```

## 📋 GitHub Secrets Checklist

### Backend (Required)
- [ ] `AWS_ACCESS_KEY_ID`
- [ ] `AWS_SECRET_ACCESS_KEY`

### Mobile (Required)
- [ ] `EXPO_TOKEN`

### iOS (Optional - for TestFlight)
- [ ] `APPLE_ID`
- [ ] `ASC_APP_ID`
- [ ] `APPLE_TEAM_ID`
- [ ] `ASC_API_KEY_ISSUER_ID`
- [ ] `ASC_API_KEY_ID`

## 🔄 Workflow Triggers

| Event | Backend | Mobile |
|-------|---------|--------|
| PR to main/develop | ✅ Test & Lint | ✅ Test & Lint |
| Push to main | ✅ Test, Build, Deploy | ✅ Test, Build, Submit |
| Push to develop | ❌ | ✅ Test, Build |

## 📊 Build Status

Check build status at:
- GitHub Actions: `https://github.com/YOUR_ORG/YOUR_REPO/actions`
- Expo Builds: `https://expo.dev`

## 🛠️ Setup Steps

### First Time Setup

1. **Install Tools**
   ```bash
   # Install AWS CLI
   # macOS: brew install awscli
   # Windows: choco install awscli
   
   # Install EAS CLI
   npm install -g eas-cli
   ```

2. **Configure AWS**
   ```bash
   aws configure
   # Enter your AWS credentials
   ```

3. **Configure Expo**
   ```bash
   cd mobile
   eas login
   eas build:configure
   ```

4. **Run Setup Script**
   ```bash
   # Unix/Linux/macOS
   chmod +x .github/scripts/setup-cicd.sh
   ./.github/scripts/setup-cicd.sh
   
   # Windows
   .\.github\scripts\setup-cicd.ps1
   ```

5. **Add GitHub Secrets**
   - Go to: Settings → Secrets and variables → Actions
   - Add all required secrets from checklist above

## 🐛 Common Issues

### Backend

**Issue**: Tests fail in CI but pass locally
- **Solution**: Check environment variables in workflow file
- **Solution**: Ensure test database is properly configured

**Issue**: Docker build fails
- **Solution**: Check Dockerfile syntax
- **Solution**: Verify all dependencies are in package.json

**Issue**: ECS deployment fails
- **Solution**: Check AWS credentials
- **Solution**: Verify ECS task definition exists

### Mobile

**Issue**: EAS build fails
- **Solution**: Check eas.json configuration
- **Solution**: Verify Expo token is valid
- **Solution**: Check build logs at expo.dev

**Issue**: TestFlight submission fails
- **Solution**: Verify Apple credentials
- **Solution**: Check app exists in App Store Connect
- **Solution**: Ensure API key has correct permissions

**Issue**: Build takes too long
- **Solution**: This is normal - EAS builds take 15-20 minutes
- **Solution**: Use `--local` flag for faster local builds

## 📱 Beta Testing

### iOS (TestFlight)
1. Build completes automatically on push to main
2. App submits to TestFlight
3. Add testers in App Store Connect
4. Testers receive email invitation

### Android (Google Play)
1. Build completes automatically on push to main
2. App submits to Internal Testing track
3. Add testers in Google Play Console
4. Testers can download from Play Store

## 🔍 Monitoring

### Backend
- **Logs**: AWS CloudWatch
- **Metrics**: AWS ECS Console
- **Status**: GitHub Actions

### Mobile
- **Builds**: Expo Dashboard
- **iOS**: App Store Connect
- **Android**: Google Play Console

## 📞 Support

### Documentation
- [Full CI/CD Documentation](.github/workflows/README.md)
- [Backend README](../backend/README.md)
- [Mobile README](../mobile/README.md)

### External Resources
- [GitHub Actions Docs](https://docs.github.com/en/actions)
- [AWS ECS Docs](https://docs.aws.amazon.com/ecs/)
- [Expo EAS Docs](https://docs.expo.dev/build/introduction/)

## 💡 Tips

1. **Always test locally first** before pushing
2. **Use feature branches** for development
3. **Create PRs** to trigger CI checks
4. **Monitor build times** and optimize if needed
5. **Keep secrets secure** - never commit them
6. **Review logs** after each deployment
7. **Test beta builds** before promoting to production

## 🎯 Best Practices

- ✅ Run `npm test` before committing
- ✅ Run `npm run lint` before committing
- ✅ Use meaningful commit messages
- ✅ Keep PRs small and focused
- ✅ Review CI logs for warnings
- ✅ Update documentation when changing workflows
- ✅ Test beta builds thoroughly

## 📈 Metrics to Track

- Build success rate
- Build duration
- Deployment frequency
- Time to production
- Test coverage
- Error rates

---

**Last Updated**: 2025-01-XX
**Version**: 1.0.0
