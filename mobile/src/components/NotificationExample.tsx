import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, Alert } from 'react-native';
import notificationService from '../services/notification.service';

/**
 * Example component demonstrating push notification usage
 * This can be used for testing and as a reference
 */
export const NotificationExample: React.FC = () => {
  const [pushToken, setPushToken] = useState<string | null>(null);
  const [badgeCount, setBadgeCount] = useState<number>(0);

  useEffect(() => {
    // Get current push token
    const token = notificationService.getExpoPushToken();
    setPushToken(token);

    // Get current badge count
    loadBadgeCount();
  }, []);

  const loadBadgeCount = async () => {
    const count = await notificationService.getBadgeCount();
    setBadgeCount(count);
  };

  const handleRegisterNotifications = async () => {
    try {
      const token = await notificationService.registerForPushNotifications();
      setPushToken(token);
      
      if (token) {
        Alert.alert('Success', `Push token registered: ${token.substring(0, 20)}...`);
      } else {
        Alert.alert('Info', 'Push notifications not available on this device');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to register for push notifications');
    }
  };

  const handleSendTestNotification = async () => {
    try {
      await notificationService.scheduleLocalNotification(
        'Test Notification',
        'This is a test notification from Housemate',
        {
          type: 'test',
          screen: 'Home',
        }
      );
      Alert.alert('Success', 'Test notification scheduled');
    } catch (error) {
      Alert.alert('Error', 'Failed to send test notification');
    }
  };

  const handleIncrementBadge = async () => {
    const newCount = badgeCount + 1;
    await notificationService.setBadgeCount(newCount);
    setBadgeCount(newCount);
  };

  const handleClearBadge = async () => {
    await notificationService.clearBadgeCount();
    setBadgeCount(0);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Push Notifications Test</Text>
      
      <View style={styles.section}>
        <Text style={styles.label}>Push Token:</Text>
        <Text style={styles.value}>
          {pushToken ? `${pushToken.substring(0, 30)}...` : 'Not registered'}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Badge Count:</Text>
        <Text style={styles.value}>{badgeCount}</Text>
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="Register for Notifications"
          onPress={handleRegisterNotifications}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="Send Test Notification"
          onPress={handleSendTestNotification}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="Increment Badge"
          onPress={handleIncrementBadge}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="Clear Badge"
          onPress={handleClearBadge}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  section: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
  },
  value: {
    fontSize: 12,
    color: '#666',
  },
  buttonContainer: {
    marginVertical: 5,
  },
});
