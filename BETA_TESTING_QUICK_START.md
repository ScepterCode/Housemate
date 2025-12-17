# Beta Testing Quick Start Guide

## For Administrators

### Initial Setup (One-time)

1. **Install EAS CLI**
   ```bash
   npm install -g eas-cli
   eas login
   ```

2. **Configure Credentials**
   - iOS: Set up Apple Developer account credentials
   - Android: Create Google Play service account
   - Store credentials securely in EAS

3. **Set Environment Variables**
   ```bash
   # Create .env.beta file
   cp mobile/.env.example mobile/.env.beta
   # Edit with beta-specific values
   ```

### Building Beta Releases

```bash
cd mobile

# Build for iOS
eas build --profile beta --platform ios

# Build for Android  
eas build --profile beta --platform android

# Build for both
eas build --profile beta --platform all
```

### Submitting to Beta Channels

```bash
# Submit to TestFlight (iOS)
eas submit --profile beta --platform ios

# Submit to Google Play Internal Testing (Android)
eas submit --profile beta --platform android

# Submit to both
eas submit --profile beta --platform all
```

### Inviting Beta Testers

```bash
cd mobile

# Invite single tester
node scripts/invite-beta-testers.js -p ios -e tester@example.com

# Invite multiple testers
node scripts/invite-beta-testers.js -p all -e "test1@example.com,test2@example.com"

# Invite from CSV file
node scripts/invite-beta-testers.js -p all -f scripts/testers.csv
```

## For Beta Testers

### iOS (TestFlight)

1. Install TestFlight app from App Store
2. Check email for invitation
3. Click "View in TestFlight" button
4. Tap "Accept" then "Install"
5. Open Housemate and start testing

### Android (Google Play)

1. Check email for opt-in link
2. Click the link and sign in to Google Play
3. Tap "Become a tester"
4. Open Play Store and search for "Housemate"
5. Install and start testing

### Providing Feedback

**In-App:**
- Go to Settings > Send Feedback
- Rate specific features after using them

**Email:**
- Send detailed reports to beta@housemate.app

**Bug Reports:**
Include:
- Device model and OS version
- App version (found in Settings)
- Steps to reproduce
- Screenshots if applicable

## Common Commands

### Check Build Status
```bash
eas build:list --profile beta
```

### View Submission Status
```bash
eas submit:list --profile beta
```

### Update App Configuration
```bash
# Update app.json or eas.json
# Then rebuild
eas build --profile beta --platform all
```

### View Build Logs
```bash
eas build:view <build-id>
```

## Troubleshooting

### Build Fails
- Check EAS build logs
- Verify all dependencies are installed
- Ensure credentials are configured correctly

### Submission Fails
- Verify app store credentials
- Check for missing metadata
- Review rejection reasons in console

### Testers Can't Install
- iOS: Verify TestFlight invitation sent
- Android: Ensure tester opted in via link
- Check device compatibility

## Resources

- [Full Beta Testing Guide](mobile/BETA_TESTING.md)
- [EAS Documentation](https://docs.expo.dev/eas/)
- [TestFlight Guide](https://developer.apple.com/testflight/)
- [Google Play Testing](https://support.google.com/googleplay/android-developer/answer/9845334)

## Support

- Email: beta@housemate.app
- Documentation: https://docs.housemate.app/beta
- Slack: #beta-testing

---

Last Updated: November 2025
