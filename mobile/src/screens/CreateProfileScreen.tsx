import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import profileService, { ProfileData } from '../services/profile.service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAnalytics, useScreenTracking } from '../hooks/useAnalytics';
import { AnalyticsEvent, AnalyticsScreen } from '../services/analytics.service';

interface CreateProfileScreenProps {
  navigation: any;
  route: any;
}

export default function CreateProfileScreen({ navigation, route }: CreateProfileScreenProps) {
  const { userId, role } = route.params;
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const { trackEvent } = useAnalytics();
  
  // Track screen view
  useScreenTracking(AnalyticsScreen.CREATE_PROFILE, { role });

  // Form state
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [pronouns, setPronouns] = useState('');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [smoking, setSmoking] = useState(false);
  const [petsAllowed, setPetsAllowed] = useState(false);
  const [sleepHabits, setSleepHabits] = useState<'night_owl' | 'early_bird' | 'flexible'>('flexible');
  const [accessibilityNeeded, setAccessibilityNeeded] = useState(false);
  
  // Student fields
  const [university, setUniversity] = useState('');
  const [major, setMajor] = useState('');
  
  // Professional fields
  const [industry, setIndustry] = useState('');
  
  const [bio, setBio] = useState('');

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera roll permissions to upload a photo');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const validateStep1 = (): boolean => {
    if (!age || parseInt(age) < 18 || parseInt(age) > 100) {
      Alert.alert('Validation Error', 'Please enter a valid age (18-100)');
      return false;
    }
    if (!budgetMin || parseInt(budgetMin) < 1) {
      Alert.alert('Validation Error', 'Please enter a valid minimum budget');
      return false;
    }
    if (!budgetMax || parseInt(budgetMax) < parseInt(budgetMin)) {
      Alert.alert('Validation Error', 'Maximum budget must be greater than or equal to minimum budget');
      return false;
    }
    return true;
  };

  const validateStep2 = (): boolean => {
    if (role === 'student' && !university) {
      Alert.alert('Validation Error', 'Please select your university');
      return false;
    }
    if (role === 'professional' && !industry) {
      Alert.alert('Validation Error', 'Please enter your industry');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const profileData: ProfileData = {
        age: parseInt(age),
        gender: gender || undefined,
        pronouns: pronouns || undefined,
        budget_min: parseInt(budgetMin),
        budget_max: parseInt(budgetMax),
        smoking,
        pets_allowed: petsAllowed,
        sleep_habits: sleepHabits,
        accessibility_needed: accessibilityNeeded,
        bio: bio || undefined,
      };

      // Add role-specific fields
      if (role === 'student') {
        profileData.university = university;
        profileData.major = major || undefined;
      } else if (role === 'professional') {
        profileData.industry = industry;
      }

      // Create profile
      const profile = await profileService.createProfile(profileData);

      // Upload photo if selected
      if (photoUri) {
        await profileService.uploadPhoto(userId, photoUri);
        trackEvent(AnalyticsEvent.PROFILE_PHOTO_UPLOADED);
      }

      // Track profile creation
      trackEvent(AnalyticsEvent.PROFILE_CREATED, {
        role,
        has_photo: !!photoUri,
        budget_range: `${budgetMin}-${budgetMax}`,
        smoking,
        pets_allowed: petsAllowed,
        sleep_habits: sleepHabits,
      });

      Alert.alert('Success', 'Profile created successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.replace('Main'),
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create profile');
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Basic Information</Text>
      
      <Text style={styles.label}>Age *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your age"
        keyboardType="numeric"
        value={age}
        onChangeText={setAge}
      />

      <Text style={styles.label}>Gender</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your gender (optional)"
        value={gender}
        onChangeText={setGender}
      />

      <Text style={styles.label}>Pronouns</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., he/him, she/her, they/them"
        value={pronouns}
        onChangeText={setPronouns}
      />

      <Text style={styles.label}>Budget Range *</Text>
      <View style={styles.row}>
        <TextInput
          style={[styles.input, styles.halfInput]}
          placeholder="Min ($)"
          keyboardType="numeric"
          value={budgetMin}
          onChangeText={setBudgetMin}
        />
        <TextInput
          style={[styles.input, styles.halfInput]}
          placeholder="Max ($)"
          keyboardType="numeric"
          value={budgetMax}
          onChangeText={setBudgetMax}
        />
      </View>

      <Text style={styles.label}>Sleep Habits *</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={sleepHabits}
          onValueChange={(value) => setSleepHabits(value)}
          style={styles.picker}
        >
          <Picker.Item label="Flexible" value="flexible" />
          <Picker.Item label="Night Owl" value="night_owl" />
          <Picker.Item label="Early Bird" value="early_bird" />
        </Picker>
      </View>

      <View style={styles.checkboxContainer}>
        <TouchableOpacity
          style={styles.checkbox}
          onPress={() => setSmoking(!smoking)}
        >
          <View style={[styles.checkboxBox, smoking && styles.checkboxChecked]}>
            {smoking && <Text style={styles.checkboxCheck}>✓</Text>}
          </View>
          <Text style={styles.checkboxLabel}>Smoking</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.checkbox}
          onPress={() => setPetsAllowed(!petsAllowed)}
        >
          <View style={[styles.checkboxBox, petsAllowed && styles.checkboxChecked]}>
            {petsAllowed && <Text style={styles.checkboxCheck}>✓</Text>}
          </View>
          <Text style={styles.checkboxLabel}>Pets Allowed</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.checkbox}
          onPress={() => setAccessibilityNeeded(!accessibilityNeeded)}
        >
          <View style={[styles.checkboxBox, accessibilityNeeded && styles.checkboxChecked]}>
            {accessibilityNeeded && <Text style={styles.checkboxCheck}>✓</Text>}
          </View>
          <Text style={styles.checkboxLabel}>Accessibility Features Needed</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>
        {role === 'student' ? 'Student Information' : 'Professional Information'}
      </Text>

      {role === 'student' ? (
        <>
          <Text style={styles.label}>University *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={university}
              onValueChange={(value) => setUniversity(value)}
              style={styles.picker}
            >
              <Picker.Item label="Select University" value="" />
              <Picker.Item label="New York University (NYU)" value="NYU" />
              <Picker.Item label="Boston University" value="Boston University" />
              <Picker.Item label="University of Texas at Austin" value="UT Austin" />
              <Picker.Item label="Stanford University" value="Stanford" />
              <Picker.Item label="MIT" value="MIT" />
              <Picker.Item label="Harvard University" value="Harvard" />
              <Picker.Item label="UC Berkeley" value="UC Berkeley" />
              <Picker.Item label="Other" value="Other" />
            </Picker>
          </View>

          <Text style={styles.label}>Major</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your major (optional)"
            value={major}
            onChangeText={setMajor}
          />
        </>
      ) : (
        <>
          <Text style={styles.label}>Industry *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={industry}
              onValueChange={(value) => setIndustry(value)}
              style={styles.picker}
            >
              <Picker.Item label="Select Industry" value="" />
              <Picker.Item label="Technology" value="Technology" />
              <Picker.Item label="Finance" value="Finance" />
              <Picker.Item label="Healthcare" value="Healthcare" />
              <Picker.Item label="Education" value="Education" />
              <Picker.Item label="Marketing" value="Marketing" />
              <Picker.Item label="Consulting" value="Consulting" />
              <Picker.Item label="Other" value="Other" />
            </Picker>
          </View>
        </>
      )}
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Photo & Bio</Text>

      <Text style={styles.label}>Profile Photo</Text>
      <TouchableOpacity style={styles.photoButton} onPress={pickImage}>
        {photoUri ? (
          <Text style={styles.photoButtonText}>Photo Selected ✓</Text>
        ) : (
          <Text style={styles.photoButtonText}>Choose Photo</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.label}>Bio</Text>
      <TextInput
        style={[styles.input, styles.bioInput]}
        placeholder="Tell us about yourself (optional)"
        multiline
        numberOfLines={4}
        value={bio}
        onChangeText={setBio}
        maxLength={500}
      />
      <Text style={styles.charCount}>{bio.length}/500</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Create Profile</Text>
        <Text style={styles.headerSubtitle}>Step {step} of 3</Text>
      </View>

      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${(step / 3) * 100}%` }]} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </ScrollView>

      <View style={styles.footer}>
        {step > 1 && (
          <TouchableOpacity
            style={[styles.button, styles.backButton]}
            onPress={handleBack}
            disabled={loading}
          >
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        )}

        {step < 3 ? (
          <TouchableOpacity
            style={[styles.button, styles.nextButton]}
            onPress={handleNext}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Next</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.button, styles.nextButton]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Create Profile</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: '#4A90E2',
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    marginTop: 4,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E0E0E0',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#50C878',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  stepContainer: {
    marginBottom: 20,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#2C3E50',
  },
  bioInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  checkboxContainer: {
    marginTop: 16,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#4A90E2',
    borderRadius: 4,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#4A90E2',
  },
  checkboxCheck: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#2C3E50',
  },
  photoButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#4A90E2',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  photoButtonText: {
    color: '#4A90E2',
    fontSize: 16,
    fontWeight: '600',
  },
  charCount: {
    textAlign: 'right',
    color: '#999',
    fontSize: 12,
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#4A90E2',
    marginRight: 10,
  },
  backButtonText: {
    color: '#4A90E2',
    fontSize: 16,
    fontWeight: '600',
  },
  nextButton: {
    backgroundColor: '#4A90E2',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
