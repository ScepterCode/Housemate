# Push Notifications Implementation

This document describes the push notification system implementation for the Housemate mobile app.

## Overview

The push notification system uses Expo Notifications to handle push notifications on both iOS and Android platforms. The system supports:

- Push notification registration and token management
- Foreground and background notification handling
- Deep linking from notifications to specific screens
- Badge count management
- Notification permissions handling

## Architecture

### Components

1. **NotificationService** (`mobile/src/services/notification.service.ts`)
   - Handles push notification registration
   - Manages device tokens with backend
   - Provides notification listeners
   - Manages badge counts

2. **useNotifications Hook** (`mobile/src/hooks/useNotifications.ts`)
   - React hook for managing notifications in components
   - Handles notification responses and navigation
   - Provides notification state

3. **App.tsx Integration**
   - Sets up notification listeners on app startup
   - Handles deep linking from notifications
   - Registers push tokens after authentication

## Setup

### 1. Expo Configuration

The `app.json` file includes the necessary notification configuration:

```json
{
  "expo": {
    "plugins": [
      [
        "expo-notifications",
        {
          "icon": "./assets/notification-icon.png",
          "color": "#4A90E2",
          "sounds": ["./assets/notification-sound.wav"]
        }
      ]
    ],
    "notification": {
      "icon": "./assets/notification-icon.png",
      "color": "#4A90E2",
      "androidMode": "default",
      "androidCollapsedTitle": "New notification from Housemate"
    }
  }
}
```

### 2. Android Permissions

The following permissions are added for Android:
- `RECEIVE_BOOT_COMPLETED` - For notification persistence
- `VIBRATE` - For notification vibration

### 3. iOS Configuration

iOS automatically handles notification permissions through the Expo Notifications API.

## Usage

### Registering for Push Notifications

Push notifications are automatically registered when the user logs in:

```typescript
// In App.tsx
useEffect(() => {
  if (isAuthenticated) {
    registerPushNotifications();
  }
}, [isAuthenticated]);
```

### Using the Notification Service

```typescript
import notificationService from './src/services/notification.service';

// Register for push notifications
const token = await notificationService.registerForPushNotifications();

// Add notification listener
const subscription = notificationService.addNotificationReceivedListener(
  (notification) => {
    console.log('Notification received:', notification);
  }
);

// Add response listener (user tapped notification)
const responseSubscription = notificationService.addNotificationResponseReceivedListener(
  (response) => {
    console.log('User tapped notification:', response);
  }
);

// Cleanup
subscription.remove();
responseSubscription.remove();
```

### Using the useNotifications Hook

```typescript
import { useNotifications } from './src/hooks/useNotifications';

function MyComponent() {
  const { expoPushToken, notification } = useNotifications();

  return (
    <View>
      <Text>Push Token: {expoPushToken}</Text>
    </View>
  );
}
```

## Deep Linking

Notifications support deep linking to specific screens based on the notification data:

### Notification Data Format

```typescript
{
  type: 'new_message' | 'new_match' | 'listing_update',
  conversationId?: string,
  userId?: string,
  listingId?: string,
  screen?: string,
  userName?: string,
  userPhoto?: string
}
```

### Supported Deep Links

1. **New Message Notification**
   ```json
   {
     "type": "new_message",
     "conversationId": "conv_123",
     "userId": "user_456",
     "userName": "John Doe",
     "userPhoto": "https://..."
   }
   ```
   Navigates to: `Chat` screen with conversation details

2. **New Match Notification**
   ```json
   {
     "type": "new_match",
     "userId": "user_789"
   }
   ```
   Navigates to: `MatchDetail` screen

3. **Listing Update Notification**
   ```json
   {
     "type": "listing_update",
     "listingId": "listing_123"
   }
   ```
   Navigates to: `ListingDetail` screen

## Backend Integration

### Registering Push Token

```typescript
POST /api/v1/messages/push-token
{
  "pushToken": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
  "platform": "ios" | "android"
}
```

### Unregistering Push Token

```typescript
DELETE /api/v1/messages/push-token
{
  "pushToken": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]"
}
```

### Sending Notifications

The backend uses the `NotificationService` to send push notifications:

```typescript
await notificationService.sendMessageNotification(
  recipientId,
  senderName,
  messageContent,
  conversationId
);
```

## Testing

### Testing on Physical Devices

Push notifications only work on physical devices. To test:

1. Build the app using EAS Build or Expo Go
2. Install on a physical iOS or Android device
3. Grant notification permissions when prompted
4. Send a test notification from the backend

### Testing Locally

For local testing without a physical device:

```typescript
// Schedule a local notification
await notificationService.scheduleLocalNotification(
  'Test Title',
  'Test Body',
  { type: 'new_message', conversationId: 'test_123' }
);
```

## Badge Management

The app automatically manages notification badges:

```typescript
// Get current badge count
const count = await notificationService.getBadgeCount();

// Set badge count
await notificationService.setBadgeCount(5);

// Clear badge count
await notificationService.clearBadgeCount();
```

Badge count is automatically cleared when:
- User taps on a notification
- User opens the relevant screen

## Notification Behavior

### Foreground Notifications

When the app is in the foreground:
- Notifications are displayed as banners
- Sound is played
- Badge count is updated
- Notification listener is triggered

### Background Notifications

When the app is in the background:
- Notifications appear in the system tray
- Tapping opens the app and navigates to the relevant screen
- Badge count is updated

### Notification Permissions

The app requests notification permissions on first launch after login. If denied:
- Push notifications will not work
- User can enable in device settings later
- App continues to function normally

## Troubleshooting

### Push Notifications Not Working

1. **Check device**: Ensure you're testing on a physical device
2. **Check permissions**: Verify notification permissions are granted
3. **Check token**: Verify push token is registered with backend
4. **Check backend**: Ensure backend is sending notifications correctly
5. **Check Expo project ID**: Update `projectId` in notification service

### Deep Linking Not Working

1. **Check navigation**: Ensure navigation ref is ready
2. **Check data format**: Verify notification data matches expected format
3. **Check screen names**: Ensure screen names match navigation configuration

### Badge Count Issues

1. **iOS**: Badge count is managed by the system
2. **Android**: Badge count may not work on all devices/launchers
3. **Clear manually**: Call `clearBadgeCount()` when appropriate

## Future Enhancements

- [ ] Rich notifications with images
- [ ] Notification categories and actions
- [ ] Scheduled notifications for reminders
- [ ] Notification preferences/settings
- [ ] Analytics for notification engagement
- [ ] A/B testing for notification content

## References

- [Expo Notifications Documentation](https://docs.expo.dev/versions/latest/sdk/notifications/)
- [Push Notification Best Practices](https://docs.expo.dev/push-notifications/overview/)
- [Deep Linking Guide](https://reactnavigation.org/docs/deep-linking/)
