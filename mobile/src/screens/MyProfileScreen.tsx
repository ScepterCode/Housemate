import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { MainStackParamList } from '../navigation/types';
import profileService from '../services/profile.service';

type MyProfileScreenNavigationProp = StackNavigationProp<
  MainStackParamList,
  'MyProfile'
>;

interface Props {
  navigation: MyProfileScreenNavigationProp;
  onLogout: () => void;
}

interface Profile {
  userId: string;
  name: string;
  email: string;
  role: 'student' | 'professional';
  age?: number;
  gender?: string;
  pronouns?: string;
  photoUrl?: string;
  budgetMin?: number;
  budgetMax?: number;
  smoking?: boolean;
  petsAllowed?: boolean;
  sleepHabits?: string;
  accessibilityNeeded?: boolean;
  university?: string;
  major?: string;
  industry?: string;
  bio?: string;
  verifiedStudent?: boolean;
  verificationLevel?: string;
}

export default function MyProfileScreen({ navigation, onLogout }: Props) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await profileService.getMyProfile();
      setProfile(data);
    } catch (error: any) {
      console.error('Error loading profile:', error);
      Alert.alert('Error', 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleEditProfile = () => {
    if (profile) {
      navigation.navigate('EditProfile', {
        userId: profile.userId,
        role: profile.role,
      });
    }
  };

  const handleSettings = () => {
    navigation.navigate('Settings');
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: onLogout,
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load profile</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadProfile}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <View style={styles.header}>
        {profile.photoUrl ? (
          <Image source={{ uri: profile.photoUrl }} style={styles.profilePhoto} />
        ) : (
          <View style={styles.profilePhotoPlaceholder}>
            <Text style={styles.profilePhotoPlaceholderText}>
              {profile.name?.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <Text style={styles.name}>{profile.name}</Text>
        <Text style={styles.email}>{profile.email}</Text>
        
        {/* Verification Badges */}
        <View style={styles.badgesContainer}>
          {profile.verifiedStudent && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>✓ Verified Student</Text>
            </View>
          )}
          {profile.verificationLevel === 'premium' && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>✓ Trusted User</Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingsButton} onPress={handleSettings}>
            <Text style={styles.settingsButtonText}>⚙️ Settings</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Profile Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Basic Information</Text>
        
        {profile.age && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Age:</Text>
            <Text style={styles.infoValue}>{profile.age}</Text>
          </View>
        )}
        
        {profile.gender && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Gender:</Text>
            <Text style={styles.infoValue}>{profile.gender}</Text>
          </View>
        )}
        
        {profile.pronouns && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Pronouns:</Text>
            <Text style={styles.infoValue}>{profile.pronouns}</Text>
          </View>
        )}
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Role:</Text>
          <Text style={styles.infoValue}>
            {profile.role === 'student' ? 'Student' : 'Young Professional'}
          </Text>
        </View>
      </View>

      {/* Budget */}
      {profile.budgetMin && profile.budgetMax && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Budget</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Range:</Text>
            <Text style={styles.infoValue}>
              ${profile.budgetMin} - ${profile.budgetMax}/month
            </Text>
          </View>
        </View>
      )}

      {/* Lifestyle Preferences */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Lifestyle Preferences</Text>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Smoking:</Text>
          <Text style={styles.infoValue}>
            {profile.smoking ? 'Yes' : 'No'}
          </Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Pets:</Text>
          <Text style={styles.infoValue}>
            {profile.petsAllowed ? 'Allowed' : 'Not Allowed'}
          </Text>
        </View>
        
        {profile.sleepHabits && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Sleep Habits:</Text>
            <Text style={styles.infoValue}>
              {profile.sleepHabits.replace('_', ' ')}
            </Text>
          </View>
        )}
        
        {profile.accessibilityNeeded && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Accessibility:</Text>
            <Text style={styles.infoValue}>Required</Text>
          </View>
        )}
      </View>

      {/* Role-Specific Information */}
      {profile.role === 'student' && (profile.university || profile.major) && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Student Information</Text>
          
          {profile.university && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>University:</Text>
              <Text style={styles.infoValue}>{profile.university}</Text>
            </View>
          )}
          
          {profile.major && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Major:</Text>
              <Text style={styles.infoValue}>{profile.major}</Text>
            </View>
          )}
        </View>
      )}

      {profile.role === 'professional' && profile.industry && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Professional Information</Text>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Industry:</Text>
            <Text style={styles.infoValue}>{profile.industry}</Text>
          </View>
        </View>
      )}

      {/* Bio */}
      {profile.bio && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Me</Text>
          <Text style={styles.bioText}>{profile.bio}</Text>
        </View>
      )}

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>

      <View style={styles.bottomSpacer} />
    </ScrollView>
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#6C757D',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  profilePhoto: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 15,
  },
  profilePhotoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  profilePhotoPlaceholderText: {
    fontSize: 48,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 5,
  },
  email: {
    fontSize: 14,
    color: '#6C757D',
    marginBottom: 15,
  },
  badgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 20,
  },
  badge: {
    backgroundColor: '#28A745',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginHorizontal: 5,
    marginVertical: 3,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  editButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  settingsButton: {
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DEE2E6',
  },
  settingsButtonText: {
    color: '#495057',
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginTop: 15,
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E9ECEF',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 16,
    color: '#6C757D',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: '#212529',
    textTransform: 'capitalize',
  },
  bioText: {
    fontSize: 16,
    color: '#495057',
    lineHeight: 24,
  },
  logoutButton: {
    backgroundColor: '#DC3545',
    marginHorizontal: 20,
    marginTop: 30,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 30,
  },
});
