# Beta Testing Guide

## Overview

This document provides instructions for setting up and managing beta testing for the Housemate mobile application using Expo Application Services (EAS) and native platform distribution channels.

## Prerequisites

### For Administrators

- Expo account with EAS access
- Apple Developer account (for iOS)
- Google Play Console account (for Android)
- EAS CLI installed: `npm install -g eas-cli`

### For Beta Testers

- iOS device running iOS 15 or later (for iOS testing)
- Android device running Android 10 or later (for Android testing)
- TestFlight app installed (for iOS)
- Google Play Store access (for Android)

## Beta Testing Infrastructure

### iOS - TestFlight

TestFlight is Apple's official beta testing platform that allows up to 10,000 external testers.

#### Setup Steps

1. **Configure App Store Connect**
   - Log in to [App Store Connect](https://appstoreconnect.apple.com)
   - Create a new app or select existing app
   - Note the App ID (ASC_APP_ID)
   - Create an API key for automation:
     - Go to Users and Access > Keys
     - Create a new key with App Manager role
     - Download the `.p8` file and note the Key ID and Issuer ID

2. **Configure EAS Credentials**
   ```bash
   cd mobile
   eas login
   eas credentials
   ```

3. **Set Environment Variables**
   Create a `.env.beta` file:
   ```
   APPLE_ID=your-apple-id@example.com
   ASC_APP_ID=your-app-store-connect-app-id
   APPLE_TEAM_ID=your-team-id
   ASC_API_KEY_ISSUER_ID=your-issuer-id
   ASC_API_KEY_ID=your-key-id
   ```

4. **Build for TestFlight**
   ```bash
   eas build --profile beta --platform ios
   ```

5. **Submit to TestFlight**
   ```bash
   eas submit --profile beta --platform ios
   ```

#### Inviting iOS Beta Testers

1. Go to App Store Connect > TestFlight
2. Click on the build you want to test
3. Add external testers:
   - Click "Add Testers"
   - Enter email addresses
   - Testers will receive an invitation email
4. Testers install TestFlight app and accept invitation
5. App appears in TestFlight for installation

### Android - Google Play Internal Testing

Google Play Internal Testing allows up to 100 testers with quick review times.

#### Setup Steps

1. **Configure Google Play Console**
   - Log in to [Google Play Console](https://play.google.com/console)
   - Create a new app or select existing app
   - Go to Setup > API access
   - Create a service account and download JSON key
   - Save as `google-service-account.json` in mobile directory

2. **Build for Google Play**
   ```bash
   eas build --profile beta --platform android
   ```

3. **Submit to Internal Testing**
   ```bash
   eas submit --profile beta --platform android
   ```

#### Inviting Android Beta Testers

1. Go to Google Play Console > Testing > Internal testing
2. Create a new release or select existing
3. Add testers:
   - Create an email list
   - Add tester email addresses
   - Share the opt-in URL with testers
4. Testers click the opt-in URL and accept
5. App appears in Google Play Store for installation

## Beta Testing Workflow

### 1. Pre-Release Checklist

Before distributing a beta build:

- [ ] All critical bugs fixed
- [ ] New features tested internally
- [ ] Release notes prepared
- [ ] Version number incremented
- [ ] Environment variables configured
- [ ] API endpoints pointing to staging/production
- [ ] Analytics tracking enabled
- [ ] Crash reporting configured

### 2. Building Beta Releases

#### iOS Beta Build
```bash
# Build for iOS
eas build --profile beta --platform ios --non-interactive

# Submit to TestFlight
eas submit --profile beta --platform ios --non-interactive
```

#### Android Beta Build
```bash
# Build for Android
eas build --profile beta --platform android --non-interactive

# Submit to Google Play
eas submit --profile beta --platform android --non-interactive
```

#### Both Platforms
```bash
# Build for both platforms
eas build --profile beta --platform all --non-interactive

# Submit to both platforms
eas submit --profile beta --platform all --non-interactive
```

### 3. Release Notes Template

Create release notes for each beta build:

```markdown
# Housemate Beta v1.0.0 (Build 42)

## What's New
- New onboarding flow for first-time users
- Improved video tour playback performance
- Added feedback collection for key features

## Improvements
- Faster match loading times
- Better error messages
- Enhanced accessibility support

## Bug Fixes
- Fixed crash when viewing listings without photos
- Resolved issue with message notifications
- Fixed video playback on older devices

## Known Issues
- Occasional delay in push notifications
- Map view may lag on low-end devices

## Testing Focus
Please pay special attention to:
1. Onboarding experience for new users
2. Video tour playback quality
3. Feedback submission flow
4. Overall app stability

## How to Report Issues
- Use the in-app "Send Feedback" option in Settings
- Email: beta@housemate.app
- Include: Device model, OS version, steps to reproduce
```

### 4. Tester Communication

#### Initial Invitation Email Template

```
Subject: You're Invited to Beta Test Housemate!

Hi [Name],

Thank you for joining the Housemate beta testing program! We're excited to have you help us build a better roommate and housing platform.

Getting Started:

iOS (TestFlight):
1. Install TestFlight from the App Store
2. Click the invitation link in your email
3. Accept the invitation and install Housemate

Android (Google Play):
1. Click the opt-in link: [LINK]
2. Accept the invitation
3. Install Housemate from the Play Store

What We Need From You:
- Test all major features (matching, messaging, listings)
- Report any bugs or issues you encounter
- Share your honest feedback about the user experience
- Try to break things! We want to find issues before launch

How to Provide Feedback:
- In-app: Settings > Send Feedback
- Email: beta@housemate.app
- Slack: #beta-testing (if applicable)

Beta Testing Guidelines:
- This is a pre-release version, expect some bugs
- Your data may be reset between builds
- Don't share screenshots or details publicly
- NDA applies (if signed)

Thank you for your help!

The Housemate Team
```

#### Update Notification Template

```
Subject: New Housemate Beta Build Available - v1.0.0 (Build 42)

Hi Beta Testers,

A new beta build is now available with exciting updates!

What's New:
- Onboarding flow for new users
- Feedback collection system
- Performance improvements

Please update your app and test the new features. We especially need feedback on the onboarding experience.

Update Instructions:
- iOS: Open TestFlight, tap Update
- Android: Open Play Store, tap Update

Release notes: [LINK]

Thanks for testing!
```

## Beta Tester Management

### Creating Tester Groups

Organize testers into groups for targeted testing:

1. **Internal Team** (5-10 people)
   - Developers and QA team
   - Test every build before external release
   - Focus on technical issues

2. **Early Adopters** (20-30 people)
   - Trusted users from target audience
   - Test major features and user flows
   - Provide detailed feedback

3. **General Beta** (50-100 people)
   - Broader audience testing
   - Real-world usage patterns
   - Diverse devices and scenarios

### Tester Onboarding Checklist

For each new tester:

- [ ] Send invitation email with instructions
- [ ] Add to appropriate tester group
- [ ] Provide access to feedback channels
- [ ] Share beta testing guidelines
- [ ] Collect device information (optional)
- [ ] Send welcome survey (optional)

### Tester Offboarding

When removing testers:

- [ ] Remove from TestFlight/Play Console
- [ ] Send thank you email
- [ ] Collect final feedback
- [ ] Revoke access to beta channels
- [ ] Offer early access to production release

## Feedback Collection

### In-App Feedback

The app includes built-in feedback collection:

- Video tour ratings
- Match accuracy ratings
- Coworking filter feedback
- General feedback form

Access feedback data:
```bash
# API endpoint
GET /api/v1/feedback/statistics

# Requires admin authentication
```

### External Feedback Channels

1. **Email**: beta@housemate.app
2. **Slack**: #beta-testing channel
3. **Google Forms**: [Beta Feedback Form]
4. **Weekly Surveys**: Sent via email

### Bug Report Template

Encourage testers to use this format:

```
**Device**: iPhone 13 Pro, iOS 16.5
**App Version**: 1.0.0 (Build 42)
**Issue**: App crashes when viewing video tour

**Steps to Reproduce**:
1. Open any listing with a video tour
2. Tap play on the video
3. App crashes after 5 seconds

**Expected**: Video should play smoothly
**Actual**: App crashes

**Screenshots**: [Attach if available]
**Frequency**: Every time / Sometimes / Once
```

## Monitoring and Analytics

### Key Metrics to Track

1. **Adoption Metrics**
   - Number of active beta testers
   - Daily/weekly active users
   - Feature usage rates

2. **Performance Metrics**
   - App crash rate
   - API response times
   - Video playback success rate

3. **Engagement Metrics**
   - Time spent in app
   - Number of matches viewed
   - Messages sent
   - Listings created

4. **Feedback Metrics**
   - Number of feedback submissions
   - Average ratings by feature
   - Bug reports submitted

### Monitoring Tools

- **Expo Dashboard**: Build status and distribution
- **Sentry**: Crash reporting and error tracking
- **Analytics Service**: User behavior tracking
- **CloudWatch**: Backend API monitoring

## Troubleshooting

### Common Issues

#### iOS TestFlight

**Issue**: Tester can't install app
- **Solution**: Check if tester accepted invitation, verify iOS version compatibility

**Issue**: Build not appearing in TestFlight
- **Solution**: Check App Store Connect for review status, may take 24-48 hours

**Issue**: Tester limit reached
- **Solution**: Remove inactive testers, upgrade to external testing (10,000 limit)

#### Android Internal Testing

**Issue**: Tester can't find app in Play Store
- **Solution**: Verify tester opted in via link, check email list membership

**Issue**: Update not appearing
- **Solution**: May take 1-2 hours to propagate, try clearing Play Store cache

**Issue**: Installation failed
- **Solution**: Check device compatibility, verify sufficient storage space

### Getting Help

- **Expo Documentation**: https://docs.expo.dev/eas/
- **TestFlight Support**: https://developer.apple.com/testflight/
- **Google Play Support**: https://support.google.com/googleplay/android-developer/

## Security and Privacy

### Beta Testing Best Practices

1. **Data Protection**
   - Use staging database for beta testing
   - Anonymize sensitive user data
   - Implement data retention policies

2. **Access Control**
   - Limit beta tester access to non-production data
   - Use separate API keys for beta builds
   - Monitor for suspicious activity

3. **Confidentiality**
   - Require NDA for sensitive features
   - Watermark screenshots (if needed)
   - Restrict sharing of beta builds

4. **Compliance**
   - Follow GDPR/CCPA requirements
   - Obtain consent for data collection
   - Provide privacy policy to testers

## Beta Testing Timeline

### Phase 1: Internal Testing (Week 1-2)
- 5-10 internal testers
- Focus: Critical bugs, core functionality
- Goal: Stable build for external testing

### Phase 2: Closed Beta (Week 3-4)
- 20-30 early adopters
- Focus: User experience, feature feedback
- Goal: Validate product-market fit

### Phase 3: Open Beta (Week 5-6)
- 50-100 general testers
- Focus: Scale testing, edge cases
- Goal: Production-ready build

### Phase 4: Pre-Launch (Week 7)
- Final bug fixes
- Performance optimization
- Prepare for public launch

## Success Criteria

Beta testing is successful when:

- [ ] Crash rate < 1%
- [ ] Average rating > 4.0/5.0
- [ ] All critical bugs resolved
- [ ] 80%+ feature completion rate
- [ ] Positive user feedback
- [ ] Performance targets met
- [ ] Security audit passed

## Launch Preparation

Before public launch:

1. **Final Beta Build**
   - Address all critical feedback
   - Perform final QA testing
   - Update app store listings

2. **Tester Thank You**
   - Send appreciation email
   - Offer early access to production
   - Request app store reviews

3. **Production Release**
   - Build production version
   - Submit to app stores
   - Monitor initial launch metrics

## Contact

For beta testing questions:
- **Email**: beta@housemate.app
- **Slack**: #beta-testing
- **Documentation**: https://docs.housemate.app/beta

---

Last Updated: November 2025
Version: 1.0
