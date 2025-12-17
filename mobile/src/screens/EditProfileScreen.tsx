import React, { useState, useEffect } from 'react';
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
import profileService, { Profile } from '../services/profile.service';

interface EditProfileScreenProps {
  navigation: any;
  route: any;
}

export default function EditProfileScreen({ navigation, route }: EditProfileScreenProps) {
  const { userId, role } = route.params;
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [photoUri, setPhotoUri] = useState<string | null>(null);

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
  const [university, setUniversity] = useState('');
  const [major, setMajor] = useState('');
  const [industry, setIndustry] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const profileData = await profileService.getProfile(userId);
      setProfile(profileData);
      
      // Populate form fields
      setAge(profileData.age?.toString() || '');
      setGender(profileData.gender || '');
      setPronouns(profileData.pronouns || '');
      setBudgetMin(profileData.budget_min?.toString() || '');
      setBudgetMax(profileData.budget_max?.toString() || '');
      setSmoking(profileData.smoking || false);
      setPetsAllowed(profileData.pets_allowed || false);
      setSleepHabits(profileData.sleep_habits || 'flexible');
      setAccessibilityNeeded(profileData.accessibility_needed || false);
      setUniversity(profileData.university || '');
      setMajor(profileData.major || '');
      setIndustry(profileData.industry || '');
      setBio(profileData.bio || '');
      
      if (profileData.photo_url) {
        setPhotoUri(profileData.photo_url);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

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

  const handleSave = async () => {
    if (!age || parseInt(age) < 18 || parseInt(age) > 100) {
      Alert.alert('Validation Error', 'Please enter a valid age (18-100)');
      return;
    }
    if (!budgetMin || parseInt(budgetMin) < 1) {
      Alert.alert('Validation Error', 'Please enter a valid minimum budget');
      return;
    }
    if (!budgetMax || parseInt(budgetMax) < parseInt(budgetMin)) {
      Alert.alert('Validation Error', 'Maximum budget must be greater than or equal to minimum budget');
      return;
    }

    setSaving(true);
    try {
      const updateData: any = {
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

      if (role === 'student') {
        updateData.university = university;
        updateData.major = major || undefined;
      } else if (role === 'professional') {
        updateData.industry = industry;
      }

      await profileService.updateProfile(userId, updateData);

      // Upload new photo if changed
      if (photoUri && photoUri !== profile?.photo_url) {
        await profileService.uploadPhoto(userId, photoUri);
      }

      Alert.alert('Success', 'Profile updated successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#4A90E2" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.headerButton}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving}>
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.headerButton}>Save</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Profile Photo</Text>
        <TouchableOpacity style={styles.photoButton} onPress={pickImage}>
          <Text style={styles.photoButtonText}>
            {photoUri ? 'Change Photo' : 'Add Photo'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Basic Information</Text>
        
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

        {role === 'student' ? (
          <>
            <Text style={styles.sectionTitle}>Student Information</Text>
            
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
            <Text style={styles.sectionTitle}>Professional Information</Text>
            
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

        <Text style={styles.sectionTitle}>About You</Text>
        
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

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#4A90E2',
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerButton: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginTop: 20,
    marginBottom: 12,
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
});
