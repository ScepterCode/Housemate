# Known Issues

## Overview

This document tracks known issues in the Housemate application. Issues are categorized by severity and include workarounds where available.

**Last Updated:** November 2025  
**Version:** 1.0.0 (Beta)

## Critical Issues

> Issues that prevent core functionality or cause data loss. Must be fixed immediately.

*No critical issues at this time.*

## High Priority Issues

> Issues that significantly impact user experience but have workarounds.

### H-1: Occasional Push Notification Delay
**Status:** Investigating  
**Affected Platforms:** iOS, Android  
**Description:** Push notifications for new messages occasionally delayed by 30-60 seconds.  
**Impact:** Users may not receive immediate notification of new messages.  
**Workaround:** Pull to refresh in conversations list to check for new messages.  
**Target Fix:** v1.0.1

### H-2: Video Upload Fails on Slow Connections
**Status:** In Progress  
**Affected Platforms:** iOS, Android  
**Description:** Video uploads may timeout on 3G or slower connections.  
**Impact:** Users on slow networks cannot upload video tours.  
**Workaround:** Upload videos on WiFi or 4G connection.  
**Target Fix:** v1.0.2 (implement chunked upload)

## Medium Priority Issues

> Issues that affect some users or have easy workarounds.

### M-1: Map View Lag on Older Devices
**Status:** Known  
**Affected Platforms:** Android (devices < 2GB RAM)  
**Description:** Map view in listing search may lag or stutter on older Android devices.  
**Impact:** Reduced performance when viewing map.  
**Workaround:** Use list view instead of map view.  
**Target Fix:** v1.1.0 (optimize map rendering)

### M-2: Profile Photo Compression Quality
**Status:** Investigating  
**Affected Platforms:** iOS, Android  
**Description:** Some high-resolution photos appear slightly compressed after upload.  
**Impact:** Minor quality loss in profile photos.  
**Workaround:** Upload photos at 1080p resolution for best results.  
**Target Fix:** v1.0.3 (adjust compression settings)

### M-3: Keyboard Covers Input Field in Chat
**Status:** Known  
**Affected Platforms:** Android (some devices)  
**Description:** On some Android devices, keyboard may cover the message input field.  
**Impact:** User must scroll to see input field.  
**Workaround:** Scroll down to reveal input field.  
**Target Fix:** v1.0.2 (adjust keyboard handling)

### M-4: Commute Time Calculation Occasionally Fails
**Status:** Known  
**Affected Platforms:** iOS, Android  
**Description:** Google Maps API occasionally returns errors, causing commute time to not display.  
**Impact:** Commute information not available for some listings.  
**Workaround:** Distance is still shown; users can estimate commute time.  
**Target Fix:** v1.0.1 (improve error handling and caching)

## Low Priority Issues

> Minor issues that don't significantly impact functionality.

### L-1: Typing Indicator Persists After Message Sent
**Status:** Known  
**Affected Platforms:** iOS, Android  
**Description:** Typing indicator may briefly persist after message is sent.  
**Impact:** Cosmetic issue only.  
**Workaround:** None needed.  
**Target Fix:** v1.1.0

### L-2: Profile Photo Placeholder Inconsistent
**Status:** Known  
**Affected Platforms:** iOS, Android  
**Description:** Placeholder for users without photos shows different colors.  
**Impact:** Visual inconsistency.  
**Workaround:** None needed.  
**Target Fix:** v1.0.3

### L-3: Pull-to-Refresh Animation Stutters
**Status:** Known  
**Affected Platforms:** Android (some devices)  
**Description:** Pull-to-refresh animation may stutter on some devices.  
**Impact:** Minor visual issue.  
**Workaround:** None needed.  
**Target Fix:** v1.1.0

### L-4: Empty State Icons Not Centered on Tablets
**Status:** Known  
**Affected Platforms:** iOS (iPad), Android (tablets)  
**Description:** Empty state screens may not be perfectly centered on tablets.  
**Impact:** Minor layout issue on tablets.  
**Workaround:** None needed.  
**Target Fix:** v1.2.0 (tablet optimization)

## Platform-Specific Issues

### iOS Only

#### iOS-1: TestFlight Build Expiration Warning
**Status:** Expected Behavior  
**Description:** TestFlight builds expire after 90 days.  
**Impact:** Beta testers need to update to newer builds.  
**Workaround:** Install latest build from TestFlight.  
**Note:** This is normal TestFlight behavior.

#### iOS-2: Video Playback Requires User Interaction
**Status:** Expected Behavior  
**Description:** Videos don't autoplay; user must tap play button.  
**Impact:** None, this is iOS policy.  
**Workaround:** None needed.  
**Note:** This is iOS platform requirement.

### Android Only

#### AND-1: Back Button Behavior in Modals
**Status:** Known  
**Description:** Android back button may not close modals on first press.  
**Impact:** User needs to press back button twice.  
**Workaround:** Use close button in modal.  
**Target Fix:** v1.0.2

#### AND-2: Notification Sound Customization
**Status:** Planned Feature  
**Description:** Cannot customize notification sound.  
**Impact:** Users cannot change notification sound.  
**Workaround:** Use system notification settings.  
**Target Fix:** v1.2.0

## Limitations

### Current Limitations

1. **Geographic Coverage**
   - Currently supports 10-20 universities in Boston, Austin, and San Francisco
   - Coworking spaces limited to major cities
   - Expanding coverage in future releases

2. **Video Tour Duration**
   - Limited to 30-60 seconds
   - Longer videos rejected during upload
   - This is intentional to keep tours concise

3. **Photo Limits**
   - Maximum 5 photos per listing
   - Maximum 1 profile photo
   - May increase limits in future

4. **Message History**
   - Loads last 50 messages per conversation
   - Older messages require scrolling to load
   - Full history always available

5. **Offline Functionality**
   - Limited offline support
   - Cached data available offline
   - New data requires internet connection

## Workarounds and Tips

### General Tips

1. **For Best Performance**
   - Keep app updated to latest version
   - Clear cache if app feels slow (Settings > Clear Cache)
   - Restart app if experiencing issues
   - Ensure stable internet connection

2. **For Video Tours**
   - Record in landscape mode for best viewing
   - Use good lighting
   - Keep videos 45-60 seconds for best results
   - Upload on WiFi for faster processing

3. **For Messaging**
   - Enable push notifications for instant alerts
   - Check notification permissions if not receiving alerts
   - Pull to refresh if messages seem delayed

4. **For Search**
   - Use specific filters to narrow results
   - Adjust radius if not finding enough matches
   - Try different search criteria if results limited

## Reporting New Issues

### How to Report

1. **In-App Feedback**
   - Go to Settings > Send Feedback
   - Select issue type
   - Provide detailed description

2. **Email**
   - Send to: beta@housemate.app
   - Include: Device model, OS version, app version
   - Attach screenshots if possible

3. **Bug Report Template**
   ```
   Device: [e.g., iPhone 13 Pro, iOS 16.5]
   App Version: [e.g., 1.0.0 Build 42]
   Issue: [Brief description]
   
   Steps to Reproduce:
   1. [First step]
   2. [Second step]
   3. [etc.]
   
   Expected: [What should happen]
   Actual: [What actually happens]
   
   Frequency: [Always / Sometimes / Once]
   Screenshots: [Attach if available]
   ```

### What to Include

- **Device Information**: Model and OS version
- **App Version**: Found in Settings
- **Steps to Reproduce**: Detailed steps
- **Expected vs Actual**: What should happen vs what happens
- **Screenshots**: If applicable
- **Frequency**: How often it occurs

## Issue Status Definitions

- **Known**: Issue confirmed and documented
- **Investigating**: Team is researching the issue
- **In Progress**: Fix is being developed
- **Testing**: Fix is being tested
- **Fixed**: Issue resolved in specified version
- **Won't Fix**: Issue will not be addressed
- **Expected Behavior**: Not a bug, working as designed

## Version History

### v1.0.0 (Current Beta)
- Initial beta release
- Known issues documented above

### Planned Fixes

**v1.0.1** (Week 1)
- Fix push notification delays
- Improve commute calculation error handling
- Minor bug fixes

**v1.0.2** (Week 2)
- Implement chunked video upload
- Fix keyboard covering input on Android
- Fix back button behavior in modals

**v1.0.3** (Week 3)
- Adjust photo compression settings
- Fix profile photo placeholder
- Minor UI improvements

**v1.1.0** (Month 2)
- Optimize map rendering
- Fix typing indicator persistence
- Tablet layout improvements

**v1.2.0** (Month 3)
- Tablet optimization
- Custom notification sounds (Android)
- Additional features

## Contact

For questions about known issues:
- **Email**: beta@housemate.app
- **Documentation**: https://docs.housemate.app
- **Support**: Settings > Help & Support

---

**Note:** This document is updated regularly as new issues are discovered and fixed. Check back frequently for the latest information.
