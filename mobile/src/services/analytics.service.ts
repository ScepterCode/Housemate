/**
 * Analytics Service
 * 
 * Tracks user events and screen views for analytics purposes.
 * Can be integrated with providers like Amplitude, Mixpanel, or Firebase Analytics.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// Event types
export enum AnalyticsEvent {
  // Authentication events
  SIGN_UP_STARTED = 'sign_up_started',
  SIGN_UP_COMPLETED = 'sign_up_completed',
  LOGIN_COMPLETED = 'login_completed',
  LOGOUT = 'logout',
  
  // Profile events
  PROFILE_CREATED = 'profile_created',
  PROFILE_UPDATED = 'profile_updated',
  PROFILE_PHOTO_UPLOADED = 'profile_photo_uploaded',
  
  // Match events
  MATCH_VIEWED = 'match_viewed',
  MATCH_SEARCH_PERFORMED = 'match_search_performed',
  MATCH_FILTER_APPLIED = 'match_filter_applied',
  MATCH_ACCEPTED = 'match_accepted',
  MATCH_REJECTED = 'match_rejected',
  
  // Messaging events
  MESSAGE_SENT = 'message_sent',
  CONVERSATION_STARTED = 'conversation_started',
  ICEBREAKER_USED = 'icebreaker_used',
  
  // Listing events
  LISTING_CREATED = 'listing_created',
  LISTING_VIEWED = 'listing_viewed',
  LISTING_SEARCH_PERFORMED = 'listing_search_performed',
  LISTING_FILTER_APPLIED = 'listing_filter_applied',
  LISTING_PHOTO_UPLOADED = 'listing_photo_uploaded',
  LISTING_VIDEO_UPLOADED = 'listing_video_uploaded',
  
  // Verification events
  EMAIL_VERIFIED = 'email_verified',
  STUDENT_VERIFICATION_STARTED = 'student_verification_started',
  ID_VERIFICATION_STARTED = 'id_verification_started',
  
  // Report events
  REPORT_SUBMITTED = 'report_submitted',
  
  // Error events
  ERROR_OCCURRED = 'error_occurred',
  API_ERROR = 'api_error',
}

// Screen names
export enum AnalyticsScreen {
  WELCOME = 'Welcome',
  LOGIN = 'Login',
  REGISTER = 'Register',
  CREATE_PROFILE = 'CreateProfile',
  EDIT_PROFILE = 'EditProfile',
  MY_PROFILE = 'MyProfile',
  SETTINGS = 'Settings',
  SUGGESTED_MATCHES = 'SuggestedMatches',
  ROOMMATE_SEARCH = 'RoommateSearch',
  MATCH_DETAIL = 'MatchDetail',
  LISTING_SEARCH = 'ListingSearch',
  LISTING_DETAIL = 'ListingDetail',
  CREATE_LISTING = 'CreateListing',
  CONVERSATIONS = 'Conversations',
  CHAT = 'Chat',
  REPORT = 'Report',
}

interface EventProperties {
  [key: string]: string | number | boolean | undefined;
}

interface UserProperties {
  userId?: string;
  email?: string;
  role?: string;
  verificationLevel?: string;
  [key: string]: string | number | boolean | undefined;
}

class AnalyticsService {
  private userId: string | null = null;
  private userProperties: UserProperties = {};
  private sessionId: string | null = null;
  private isEnabled: boolean = true;

  /**
   * Initialize analytics service
   */
  async initialize(): Promise<void> {
    try {
      // Generate session ID
      this.sessionId = this.generateSessionId();
      
      // Load user ID from storage if exists
      const storedUserId = await AsyncStorage.getItem('analytics_user_id');
      if (storedUserId) {
        this.userId = storedUserId;
      }

      // Check if analytics is enabled (respect user privacy settings)
      const analyticsEnabled = await AsyncStorage.getItem('analytics_enabled');
      this.isEnabled = analyticsEnabled !== 'false';

      console.log('[Analytics] Initialized', { sessionId: this.sessionId });
    } catch (error) {
      console.error('[Analytics] Initialization error:', error);
    }
  }

  /**
   * Set user ID for tracking
   */
  async setUserId(userId: string): Promise<void> {
    this.userId = userId;
    await AsyncStorage.setItem('analytics_user_id', userId);
    console.log('[Analytics] User ID set:', userId);
  }

  /**
   * Set user properties
   */
  setUserProperties(properties: UserProperties): void {
    this.userProperties = { ...this.userProperties, ...properties };
    console.log('[Analytics] User properties updated:', properties);
  }

  /**
   * Clear user data (on logout)
   */
  async clearUser(): Promise<void> {
    this.userId = null;
    this.userProperties = {};
    await AsyncStorage.removeItem('analytics_user_id');
    console.log('[Analytics] User data cleared');
  }

  /**
   * Track an event
   */
  trackEvent(eventName: AnalyticsEvent, properties?: EventProperties): void {
    if (!this.isEnabled) {
      return;
    }

    const eventData = {
      event: eventName,
      properties: {
        ...properties,
        userId: this.userId,
        sessionId: this.sessionId,
        timestamp: new Date().toISOString(),
        platform: 'mobile',
      },
      userProperties: this.userProperties,
    };

    // Log to console (in production, send to analytics provider)
    console.log('[Analytics] Event:', eventData);

    // TODO: Send to analytics provider (Amplitude, Mixpanel, etc.)
    // Example for Amplitude:
    // amplitude.track(eventName, eventData.properties);
    
    // Example for Mixpanel:
    // mixpanel.track(eventName, eventData.properties);
  }

  /**
   * Track screen view
   */
  trackScreen(screenName: AnalyticsScreen, properties?: EventProperties): void {
    if (!this.isEnabled) {
      return;
    }

    const screenData = {
      screen: screenName,
      properties: {
        ...properties,
        userId: this.userId,
        sessionId: this.sessionId,
        timestamp: new Date().toISOString(),
        platform: 'mobile',
      },
    };

    console.log('[Analytics] Screen view:', screenData);

    // TODO: Send to analytics provider
    // Example for Amplitude:
    // amplitude.logEvent('screen_view', { screen_name: screenName, ...properties });
  }

  /**
   * Track navigation pattern
   */
  trackNavigation(from: string, to: string): void {
    this.trackEvent(AnalyticsEvent.MATCH_VIEWED, {
      from_screen: from,
      to_screen: to,
      navigation_type: 'screen_transition',
    });
  }

  /**
   * Track timing (for performance monitoring)
   */
  trackTiming(category: string, variable: string, timeMs: number): void {
    if (!this.isEnabled) {
      return;
    }

    console.log('[Analytics] Timing:', {
      category,
      variable,
      timeMs,
      userId: this.userId,
      sessionId: this.sessionId,
    });

    // TODO: Send to analytics provider
  }

  /**
   * Track error
   */
  trackError(error: Error, context?: EventProperties): void {
    this.trackEvent(AnalyticsEvent.ERROR_OCCURRED, {
      error_message: error.message,
      error_stack: error.stack,
      ...context,
    });
  }

  /**
   * Enable or disable analytics
   */
  async setEnabled(enabled: boolean): Promise<void> {
    this.isEnabled = enabled;
    await AsyncStorage.setItem('analytics_enabled', enabled.toString());
    console.log('[Analytics] Enabled status:', enabled);
  }

  /**
   * Generate a unique session ID
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Export singleton instance
export const analyticsService = new AnalyticsService();
