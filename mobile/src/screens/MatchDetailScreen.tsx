import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import profileService, { Profile } from '../services/profile.service';
import FeedbackModal from '../components/FeedbackModal';
import { useFeedback } from '../hooks/useFeedback';

interface MatchDetailScreenProps {
  navigation: any;
  route: {
    params: {
      userId: string;
    };
  };
}

export const MatchDetailScreen: React.FC<MatchDetailScreenProps> = ({
  navigation,
  route,
}) => {
  const { userId } = route.params;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const feedback = useFeedback();

  useEffect(() => {
    loadProfile();
  }, [userId]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const profileData = await profileService.getProfile(userId);
      setProfile(profileData);
    } catch (err: any) {
      setError(err.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleMessagePress = async () => {
    try {
      // Create or get conversation
      const { messageService } = await import('../services/message.service');
      const conversation = await messageService.createConversation(userId);
      
      // Navigate to chat screen
      navigation.navigate('Chat', {
        conversationId: conversation.conversation_id,
        otherUserId: userId,
        otherUserName: profile?.name || 'User',
        otherUserPhoto: profile?.photo_url,
      });
    } catch (error) {
      console.error('Failed to create conversation:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (error || !profile) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error || 'Profile not found'}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={loadProfile}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profile Photo */}
        <View style={styles.photoContainer}>
          {profile.photo_url ? (
            <Image source={{ uri: profile.photo_url }} style={styles.photo} />
          ) : (
            <View style={[styles.photo, styles.photoPlaceholder]}>
              <Text style={styles.photoPlaceholderText}>
                {profile.user_id.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
        </View>

        {/* Basic Info */}
        <View style={styles.section}>
          <Text style={styles.age}>Age: {profile.age}</Text>
          {profile.gender && (
            <Text style={styles.detail}>Gender: {profile.gender}</Text>
          )}
          {profile.pronouns && (
            <Text style={styles.detail}>Pronouns: {profile.pronouns}</Text>
          )}
        </View>

        {/* Budget */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Budget</Text>
          <Text style={styles.budget}>
            ${profile.budget_min} - ${profile.budget_max}/month
          </Text>
        </View>

        {/* Lifestyle */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lifestyle</Text>
          <View style={styles.lifestyleGrid}>
            <View style={styles.lifestyleItem}>
              <Text style={styles.lifestyleLabel}>Smoking</Text>
              <Text style={styles.lifestyleValue}>
                {profile.smoking ? 'Yes' : 'No'}
              </Text>
            </View>
            <View style={styles.lifestyleItem}>
              <Text style={styles.lifestyleLabel}>Pets</Text>
              <Text style={styles.lifestyleValue}>
                {profile.pets_allowed ? 'Allowed' : 'Not allowed'}
              </Text>
            </View>
            <View style={styles.lifestyleItem}>
              <Text style={styles.lifestyleLabel}>Sleep Habits</Text>
              <Text style={styles.lifestyleValue}>
                {profile.sleep_habits === 'night_owl'
                  ? 'Night Owl'
                  : profile.sleep_habits === 'early_bird'
                  ? 'Early Bird'
                  : 'Flexible'}
              </Text>
            </View>
            {profile.accessibility_needed && (
              <View style={styles.lifestyleItem}>
                <Text style={styles.lifestyleLabel}>Accessibility</Text>
                <Text style={styles.lifestyleValue}>Required</Text>
              </View>
            )}
          </View>
        </View>

        {/* Student Info */}
        {profile.university && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
            <Text style={styles.detail}>🎓 {profile.university}</Text>
            {profile.major && (
              <Text style={styles.detail}>📚 Major: {profile.major}</Text>
            )}
          </View>
        )}

        {/* Professional Info */}
        {profile.industry && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional</Text>
            <Text style={styles.detail}>💼 {profile.industry}</Text>
          </View>
        )}

        {/* Bio */}
        {profile.bio && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.bio}>{profile.bio}</Text>
          </View>
        )}
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.messageButton}
          onPress={handleMessagePress}
        >
          <Text style={styles.messageButtonText}>💬 Send Message</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.feedbackButton}
          onPress={() => feedback.showMatchAccuracyFeedback(userId)}
        >
          <Text style={styles.feedbackButtonText}>⭐ Rate This Match</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.reportButton}
          onPress={() =>
            navigation.navigate('Report', {
              reportedUserId: userId,
              reportType: 'user',
            })
          }
        >
          <Text style={styles.reportButtonText}>🚩 Report User</Text>
        </TouchableOpacity>
      </View>

      {/* Feedback Modal */}
      <FeedbackModal
        visible={feedback.visible}
        onClose={feedback.hideFeedback}
        feedbackType={feedback.config.feedbackType}
        title={feedback.config.title}
        metadata={feedback.config.metadata}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6C757D',
  },
  errorText: {
    fontSize: 16,
    color: '#FF6B6B',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  photoContainer: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: '#FFFFFF',
  },
  photo: {
    width: 150,
    height: 150,
    borderRadius: 75,
  },
  photoPlaceholder: {
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: {
    color: '#FFFFFF',
    fontSize: 60,
    fontWeight: 'bold',
  },
  section: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 12,
  },
  age: {
    fontSize: 16,
    color: '#2C3E50',
    marginBottom: 4,
  },
  detail: {
    fontSize: 14,
    color: '#6C757D',
    marginBottom: 4,
  },
  budget: {
    fontSize: 20,
    fontWeight: '600',
    color: '#4A90E2',
  },
  lifestyleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  lifestyleItem: {
    width: '50%',
    marginBottom: 16,
  },
  lifestyleLabel: {
    fontSize: 12,
    color: '#6C757D',
    marginBottom: 4,
  },
  lifestyleValue: {
    fontSize: 16,
    color: '#2C3E50',
    fontWeight: '500',
  },
  bio: {
    fontSize: 14,
    color: '#2C3E50',
    lineHeight: 20,
  },
  footer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  messageButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  messageButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  feedbackButton: {
    backgroundColor: '#FBBF24',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  feedbackButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  reportButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  reportButtonText: {
    color: '#FF6B6B',
    fontSize: 16,
    fontWeight: '600',
  },
});
