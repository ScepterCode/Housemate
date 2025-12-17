import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import apiClient from '../config/api';
import { ApiResponse } from '../types';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface NotificationData {
  type?: string;
  conversationId?: string;
  listingId?: string;
  userId?: string;
  screen?: string;
  [key: string]: any;
}

class NotificationService {
  private expoPushToken: string | null = null;

  /**
   * Request notification permissions and register device token
   */
  async registerForPushNotifications(): Promise<string | null> {
    try {
      // Check if we're on a physical device
      if (!this.isPhysicalDevice()) {
        console.log('Push notifications only work on physical devices');
        return null;
      }

      // Request permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Failed to get push notification permissions');
        return null;
      }

      // Get Expo push token
      const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId: 'your-project-id', // Replace with actual Expo project ID
      });

      this.expoPushToken = tokenData.data;

      // Register token with backend
      await this.registerTokenWithBackend(this.expoPushToken);

      return this.expoPushToken;
    } catch (error) {
      console.error('Error registering for push notifications:', error);
      return null;
    }
  }

  /**
   * Register push token with backend
   */
  private async registerTokenWithBackend(pushToken: string | null): Promise<void> {
    try {
      if (!pushToken) {
        return;
      }

      const platform = Platform.OS === 'ios' ? 'ios' : 'android';

      await apiClient.post<ApiResponse>('/messages/push-token', {
        pushToken,
        platform,
      });

      console.log('Push token registered with backend');
    } catch (error) {
      console.error('Error registering push token with backend:', error);
      // Don't throw - this is non-critical
    }
  }

  /**
   * Unregister push token from backend
   */
  async unregisterPushToken(): Promise<void> {
    try {
      if (!this.expoPushToken) {
        return;
      }

      await apiClient.delete<ApiResponse>('/messages/push-token', {
        data: { pushToken: this.expoPushToken },
      });

      console.log('Push token unregistered from backend');
      this.expoPushToken = null;
    } catch (error) {
      console.error('Error unregistering push token:', error);
    }
  }

  /**
   * Check if running on physical device
   */
  private isPhysicalDevice(): boolean {
    // Expo push notifications only work on physical devices
    // In development, we can still test on physical devices
    return Platform.OS === 'android' || Platform.OS === 'ios';
  }

  /**
   * Get the current push token
   */
  getExpoPushToken(): string | null {
    return this.expoPushToken;
  }

  /**
   * Add notification received listener (foreground)
   */
  addNotificationReceivedListener(
    callback: (notification: Notifications.Notification) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationReceivedListener(callback);
  }

  /**
   * Add notification response listener (user tapped notification)
   */
  addNotificationResponseReceivedListener(
    callback: (response: Notifications.NotificationResponse) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationResponseReceivedListener(callback);
  }

  /**
   * Schedule a local notification (for testing)
   */
  async scheduleLocalNotification(
    title: string,
    body: string,
    data?: NotificationData
  ): Promise<string> {
    return await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: data || {},
        sound: true,
      },
      trigger: null, // Show immediately
    });
  }

  /**
   * Cancel all scheduled notifications
   */
  async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  /**
   * Get notification badge count
   */
  async getBadgeCount(): Promise<number> {
    return await Notifications.getBadgeCountAsync();
  }

  /**
   * Set notification badge count
   */
  async setBadgeCount(count: number): Promise<void> {
    await Notifications.setBadgeCountAsync(count);
  }

  /**
   * Clear badge count
   */
  async clearBadgeCount(): Promise<void> {
    await Notifications.setBadgeCountAsync(0);
  }
}

export default new NotificationService();
