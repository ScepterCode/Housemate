import React, { useState, useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { ActivityIndicator, View, StyleSheet, SafeAreaView } from 'react-native';
import * as Notifications from 'expo-notifications';
import AuthNavigator from './src/navigation/AuthNavigator';
import { MainNavigator } from './src/navigation/MainNavigator';
import OnboardingScreen from './src/screens/OnboardingScreen';
import authService from './src/services/auth.service';
import notificationService from './src/services/notification.service';
import onboardingService from './src/services/onboarding.service';
import { analyticsService } from './src/services/analytics.service';
import { OfflineIndicator } from './src/components/OfflineIndicator';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { RootStackParamList } from './src/navigation/types';

// Deep linking configuration
const linking = {
  prefixes: ['housemate://', 'https://housemate.app'],
  config: {
    screens: {
      Auth: {
        screens: {
          Welcome: 'welcome',
          Login: 'login',
          Register: 'register',
        },
      },
      Main: {
        screens: {
          Home: {
            screens: {
              SuggestedMatches: 'matches',
              RoommateSearch: 'search/roommates',
              MatchDetail: 'matches/:userId',
            },
          },
          Search: {
            screens: {
              ListingSearch: 'search/listings',
              ListingDetail: 'listings/:listingId',
            },
          },
          Messages: {
            screens: {
              Conversations: 'messages',
              Chat: 'messages/:conversationId',
            },
          },
          Profile: {
            screens: {
              MyProfile: 'profile',
              EditProfile: 'profile/edit',
              Settings: 'settings',
            },
          },
        },
      },
      Report: 'report',
      CreateListing: 'listings/create',
    },
  },
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const navigationRef = useRef<NavigationContainerRef<RootStackParamList>>(null);
  const notificationListener = useRef<Notifications.Subscription>();
  const responseListener = useRef<Notifications.Subscription>();

  useEffect(() => {
    initializeApp();
    setupNotifications();

    return () => {
      // Cleanup notification listeners
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(notificationListener.current);
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, []);

  const initializeApp = async () => {
    try {
      // Initialize analytics
      await analyticsService.initialize();
      
      // Check auth status
      await checkAuthStatus();
    } catch (error) {
      console.error('Error initializing app:', error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Register for push notifications when user logs in
    if (isAuthenticated) {
      registerPushNotifications();
    }
  }, [isAuthenticated]);

  const checkAuthStatus = async () => {
    try {
      const authenticated = await authService.isAuthenticated();
      setIsAuthenticated(authenticated);
      
      // Check if user has completed onboarding (only for new users)
      if (!authenticated) {
        const hasCompletedOnboarding = await onboardingService.hasCompletedOnboarding();
        setShowOnboarding(!hasCompletedOnboarding);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setupNotifications = () => {
    // Listen for notifications received while app is in foreground
    notificationListener.current = notificationService.addNotificationReceivedListener(
      (notification) => {
        console.log('Notification received:', notification);
      }
    );

    // Listen for user interactions with notifications
    responseListener.current = notificationService.addNotificationResponseReceivedListener(
      (response) => {
        handleNotificationResponse(response);
      }
    );
  };

  const registerPushNotifications = async () => {
    try {
      await notificationService.registerForPushNotifications();
    } catch (error) {
      console.error('Error registering push notifications:', error);
    }
  };

  const handleNotificationResponse = (response: Notifications.NotificationResponse) => {
    const data = response.notification.request.content.data as any;

    // Wait for navigation to be ready
    if (!navigationRef.current?.isReady()) {
      setTimeout(() => handleNotificationResponse(response), 100);
      return;
    }

    // Navigate based on notification type
    if (data.type === 'new_message' && data.conversationId) {
      navigationRef.current?.navigate('Main', {
        screen: 'Messages',
        params: {
          screen: 'Chat',
          params: {
            conversationId: data.conversationId,
            otherUserId: data.userId || '',
            otherUserName: data.userName || 'User',
            otherUserPhoto: data.userPhoto,
          },
        },
      } as any);
    } else if (data.type === 'new_match' && data.userId) {
      navigationRef.current?.navigate('Main', {
        screen: 'Home',
        params: {
          screen: 'MatchDetail',
          params: {
            userId: data.userId,
          },
        },
      } as any);
    } else if (data.type === 'listing_update' && data.listingId) {
      navigationRef.current?.navigate('Main', {
        screen: 'Search',
        params: {
          screen: 'ListingDetail',
          params: {
            listingId: data.listingId,
          },
        },
      } as any);
    }

    // Clear badge count
    notificationService.clearBadgeCount();
  };

  const handleLoginSuccess = async (userId?: string) => {
    setIsAuthenticated(true);
    
    // Set user ID for analytics
    if (userId) {
      await analyticsService.setUserId(userId);
    }
  };

  const handleLogout = async () => {
    // Unregister push token before logout
    await notificationService.unregisterPushToken();
    
    // Clear analytics user data
    await analyticsService.clearUser();
    
    await authService.logout();
    setIsAuthenticated(false);
  };

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
    // Track onboarding completion
    analyticsService.trackEvent('onboarding_completed', {});
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
      </View>
    );
  }

  // Show onboarding for first-time users
  if (showOnboarding) {
    return (
      <ErrorBoundary>
        <SafeAreaView style={styles.container}>
          <StatusBar style="auto" />
          <OnboardingScreen onComplete={handleOnboardingComplete} />
        </SafeAreaView>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <SafeAreaView style={styles.container}>
        <NavigationContainer ref={navigationRef} linking={linking}>
          <StatusBar style="auto" />
          <OfflineIndicator />
          {isAuthenticated ? (
            <MainNavigator onLogout={handleLogout} />
          ) : (
            <AuthNavigator onLoginSuccess={handleLoginSuccess} />
          )}
        </NavigationContainer>
      </SafeAreaView>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
});
