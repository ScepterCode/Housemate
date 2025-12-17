import notificationService from '../notification.service';
import * as Notifications from 'expo-notifications';
import apiClient from '../../config/api';

// Mock expo-notifications
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getExpoPushTokenAsync: jest.fn(),
  addNotificationReceivedListener: jest.fn(),
  addNotificationResponseReceivedListener: jest.fn(),
  removeNotificationSubscription: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  cancelAllScheduledNotificationsAsync: jest.fn(),
  getBadgeCountAsync: jest.fn(),
  setBadgeCountAsync: jest.fn(),
}));

// Mock api client
jest.mock('../../config/api', () => ({
  post: jest.fn(),
  delete: jest.fn(),
}));

// Mock Platform
jest.mock('react-native', () => ({
  Platform: {
    OS: 'ios',
  },
}));

describe('NotificationService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('registerForPushNotifications', () => {
    it('should register for push notifications successfully', async () => {
      const mockToken = 'ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]';

      (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'granted',
      });

      (Notifications.getExpoPushTokenAsync as jest.Mock).mockResolvedValue({
        data: mockToken,
      });

      (apiClient.post as jest.Mock).mockResolvedValue({
        data: { success: true },
      });

      const token = await notificationService.registerForPushNotifications();

      expect(token).toBe(mockToken);
      expect(Notifications.getPermissionsAsync).toHaveBeenCalled();
      expect(Notifications.getExpoPushTokenAsync).toHaveBeenCalled();
      expect(apiClient.post).toHaveBeenCalledWith('/messages/push-token', {
        pushToken: mockToken,
        platform: 'ios',
      });
    });

    it('should request permissions if not granted', async () => {
      const mockToken = 'ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]';

      (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'undetermined',
      });

      (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'granted',
      });

      (Notifications.getExpoPushTokenAsync as jest.Mock).mockResolvedValue({
        data: mockToken,
      });

      (apiClient.post as jest.Mock).mockResolvedValue({
        data: { success: true },
      });

      const token = await notificationService.registerForPushNotifications();

      expect(token).toBe(mockToken);
      expect(Notifications.requestPermissionsAsync).toHaveBeenCalled();
    });

    it('should return null if permissions denied', async () => {
      (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'denied',
      });

      (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'denied',
      });

      const token = await notificationService.registerForPushNotifications();

      expect(token).toBeNull();
      expect(Notifications.getExpoPushTokenAsync).not.toHaveBeenCalled();
    });

    it('should handle errors gracefully', async () => {
      (Notifications.getPermissionsAsync as jest.Mock).mockRejectedValue(
        new Error('Permission error')
      );

      const token = await notificationService.registerForPushNotifications();

      expect(token).toBeNull();
    });
  });

  describe('unregisterPushToken', () => {
    it('should unregister push token', async () => {
      const mockToken = 'ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]';

      // First register
      (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({
        status: 'granted',
      });
      (Notifications.getExpoPushTokenAsync as jest.Mock).mockResolvedValue({
        data: mockToken,
      });
      (apiClient.post as jest.Mock).mockResolvedValue({
        data: { success: true },
      });

      await notificationService.registerForPushNotifications();

      // Then unregister
      (apiClient.delete as jest.Mock).mockResolvedValue({
        data: { success: true },
      });

      await notificationService.unregisterPushToken();

      expect(apiClient.delete).toHaveBeenCalledWith('/messages/push-token', {
        data: { pushToken: mockToken },
      });
    });

    it('should not call API if no token registered', async () => {
      await notificationService.unregisterPushToken();

      expect(apiClient.delete).not.toHaveBeenCalled();
    });
  });

  describe('notification listeners', () => {
    it('should add notification received listener', () => {
      const callback = jest.fn();
      const mockSubscription = { remove: jest.fn() };

      (Notifications.addNotificationReceivedListener as jest.Mock).mockReturnValue(
        mockSubscription
      );

      const subscription = notificationService.addNotificationReceivedListener(callback);

      expect(Notifications.addNotificationReceivedListener).toHaveBeenCalledWith(callback);
      expect(subscription).toBe(mockSubscription);
    });

    it('should add notification response listener', () => {
      const callback = jest.fn();
      const mockSubscription = { remove: jest.fn() };

      (Notifications.addNotificationResponseReceivedListener as jest.Mock).mockReturnValue(
        mockSubscription
      );

      const subscription = notificationService.addNotificationResponseReceivedListener(callback);

      expect(Notifications.addNotificationResponseReceivedListener).toHaveBeenCalledWith(
        callback
      );
      expect(subscription).toBe(mockSubscription);
    });
  });

  describe('badge management', () => {
    it('should get badge count', async () => {
      (Notifications.getBadgeCountAsync as jest.Mock).mockResolvedValue(5);

      const count = await notificationService.getBadgeCount();

      expect(count).toBe(5);
      expect(Notifications.getBadgeCountAsync).toHaveBeenCalled();
    });

    it('should set badge count', async () => {
      await notificationService.setBadgeCount(10);

      expect(Notifications.setBadgeCountAsync).toHaveBeenCalledWith(10);
    });

    it('should clear badge count', async () => {
      await notificationService.clearBadgeCount();

      expect(Notifications.setBadgeCountAsync).toHaveBeenCalledWith(0);
    });
  });

  describe('local notifications', () => {
    it('should schedule local notification', async () => {
      const mockNotificationId = 'notification-123';

      (Notifications.scheduleNotificationAsync as jest.Mock).mockResolvedValue(
        mockNotificationId
      );

      const id = await notificationService.scheduleLocalNotification(
        'Test Title',
        'Test Body',
        { type: 'test' }
      );

      expect(id).toBe(mockNotificationId);
      expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith({
        content: {
          title: 'Test Title',
          body: 'Test Body',
          data: { type: 'test' },
          sound: true,
        },
        trigger: null,
      });
    });

    it('should cancel all notifications', async () => {
      await notificationService.cancelAllNotifications();

      expect(Notifications.cancelAllScheduledNotificationsAsync).toHaveBeenCalled();
    });
  });
});
