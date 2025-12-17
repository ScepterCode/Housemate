import { useEffect, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';
import notificationService, { NotificationData } from '../services/notification.service';

/**
 * Custom hook for managing push notifications
 */
export const useNotifications = () => {
  const navigation = useNavigation();
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [notification, setNotification] = useState<Notifications.Notification | null>(null);
  const notificationListener = useRef<Notifications.Subscription>();
  const responseListener = useRef<Notifications.Subscription>();

  useEffect(() => {
    // Register for push notifications
    registerForPushNotifications();

    // Listen for notifications received while app is in foreground
    notificationListener.current = notificationService.addNotificationReceivedListener(
      (notification) => {
        console.log('Notification received in foreground:', notification);
        setNotification(notification);
      }
    );

    // Listen for user interactions with notifications
    responseListener.current = notificationService.addNotificationResponseReceivedListener(
      (response) => {
        console.log('Notification response:', response);
        handleNotificationResponse(response);
      }
    );

    // Cleanup listeners on unmount
    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(notificationListener.current);
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, []);

  /**
   * Register for push notifications
   */
  const registerForPushNotifications = async () => {
    try {
      const token = await notificationService.registerForPushNotifications();
      setExpoPushToken(token);
    } catch (error) {
      console.error('Error in registerForPushNotifications:', error);
    }
  };

  /**
   * Handle notification tap/interaction
   */
  const handleNotificationResponse = (response: Notifications.NotificationResponse) => {
    const data = response.notification.request.content.data as NotificationData;

    // Navigate based on notification type
    if (data.type === 'new_message' && data.conversationId) {
      // Navigate to chat screen
      navigation.navigate('Chat' as never, {
        conversationId: data.conversationId,
        otherUserId: data.userId || '',
        otherUserName: data.userName || 'User',
        otherUserPhoto: data.userPhoto,
      } as never);
    } else if (data.type === 'new_match' && data.userId) {
      // Navigate to match detail screen
      navigation.navigate('MatchDetail' as never, {
        userId: data.userId,
      } as never);
    } else if (data.type === 'listing_update' && data.listingId) {
      // Navigate to listing detail screen
      navigation.navigate('ListingDetail' as never, {
        listingId: data.listingId,
      } as never);
    } else if (data.screen) {
      // Generic screen navigation
      navigation.navigate(data.screen as never);
    }

    // Clear the notification badge
    notificationService.clearBadgeCount();
  };

  return {
    expoPushToken,
    notification,
  };
};
