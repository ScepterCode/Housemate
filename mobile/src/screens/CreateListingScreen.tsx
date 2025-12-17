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
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { useNavigation } from '@react-navigation/native';
import listingService, { CreateListingData } from '../services/listing.service';

const CreateListingScreen = () => {
  const navigation = useNavigation();
  
  // Step management
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;
  
  // Form data
  const [rent, setRent] = useState('');
  const [utilities, setUtilities] = useState('');
  const [deposit, setDeposit] = useState('');
  const [leaseTerms, setLeaseTerms] = useState<'short_term' | 'semester' | 'annual'>('semester');
  const [moveInDate, setMoveInDate] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [amenities, setAmenities] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [isSudoAgent, setIsSudoAgent] = useState(false);
  const [reasonLeaving, setReasonLeaving] = useState('');
  const [leaseTransferable, setLeaseTransferable] = useState(false);
  
  // Media
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Loading state
  const [loading, setLoading] = useState(false);

  // Available amenities
  const availableAmenities = [
    'wifi',
    'parking',
    'laundry',
    'gym',
    'pool',
    'petFriendly',
    'furnished',
    'airConditioning',
    'heating',
    'dishwasher',
  ];

  const toggleAmenity = (amenity: string) => {
    if (amenities.includes(amenity)) {
      setAmenities(amenities.filter(a => a !== amenity));
    } else {
      setAmenities([...amenities, amenity]);
    }
  };

  const pickImages = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
        selectionLimit: 5 - selectedPhotos.length,
      });

      if (!result.canceled && result.assets) {
        const newPhotos = result.assets.map(asset => asset.uri);
        setSelectedPhotos([...selectedPhotos, ...newPhotos].slice(0, 5));
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick images');
    }
  };

  const pickVideo = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'video/mp4',
        copyToCacheDirectory: true,
      });

      if (result.type === 'success') {
        // Check file size (50MB max)
        if (result.size && result.size > 50 * 1024 * 1024) {
          Alert.alert('Error', 'Video size must be less than 50MB');
          return;
        }
        setSelectedVideo(result.uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick video');
    }
  };

  const removePhoto = (index: number) => {
    setSelectedPhotos(selectedPhotos.filter((_, i) => i !== index));
  };

  const validateStep1 = (): boolean => {
    if (!rent || parseFloat(rent) <= 0) {
      Alert.alert('Validation Error', 'Please enter a valid rent amount');
      return false;
    }
    if (!leaseTerms) {
      Alert.alert('Validation Error', 'Please select lease terms');
      return false;
    }
    if (!moveInDate) {
      Alert.alert('Validation Error', 'Please enter move-in date');
      return false;
    }
    if (isSudoAgent && !reasonLeaving) {
      Alert.alert('Validation Error', 'Please provide reason for leaving');
      return false;
    }
    return true;
  };

  const validateStep2 = (): boolean => {
    if (!address || address.length < 5) {
      Alert.alert('Validation Error', 'Please enter a valid address');
      return false;
    }
    if (!latitude || !longitude) {
      Alert.alert('Validation Error', 'Please enter location coordinates');
      return false;
    }
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    if (isNaN(lat) || lat < -90 || lat > 90) {
      Alert.alert('Validation Error', 'Invalid latitude (-90 to 90)');
      return false;
    }
    if (isNaN(lng) || lng < -180 || lng > 180) {
      Alert.alert('Validation Error', 'Invalid longitude (-180 to 180)');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;
    
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setUploadProgress(0);

      // Create listing
      const listingData: CreateListingData = {
        rent: parseFloat(rent),
        utilities: utilities ? parseFloat(utilities) : undefined,
        deposit: deposit ? parseFloat(deposit) : undefined,
        lease_terms: leaseTerms,
        move_in_date: moveInDate,
        location: {
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude),
        },
        address,
        amenities: amenities.length > 0 ? amenities : undefined,
        is_sudo_agent: isSudoAgent,
        reason_leaving: isSudoAgent ? reasonLeaving : undefined,
        lease_transferable: isSudoAgent ? leaseTransferable : undefined,
        description: description || undefined,
      };

      const listing = await listingService.createListing(listingData);
      setUploadProgress(30);

      // Upload photos if any
      if (selectedPhotos.length > 0) {
        await listingService.uploadPhotos(listing.listing_id, selectedPhotos);
        setUploadProgress(60);
      }

      // Upload video if any
      if (selectedVideo) {
        await listingService.uploadVideo(listing.listing_id, selectedVideo);
        setUploadProgress(90);
      }

      setUploadProgress(100);
      
      Alert.alert(
        'Success',
        'Listing created successfully! It will be reviewed before being published.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create listing');
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Basic Information</Text>
      
      <Text style={styles.label}>Monthly Rent *</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., 1200"
        keyboardType="numeric"
        value={rent}
        onChangeText={setRent}
      />

      <Text style={styles.label}>Utilities (optional)</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., 150"
        keyboardType="numeric"
        value={utilities}
        onChangeText={setUtilities}
      />

      <Text style={styles.label}>Deposit (optional)</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., 1200"
        keyboardType="numeric"
        value={deposit}
        onChangeText={setDeposit}
      />

      <Text style={styles.label}>Lease Terms *</Text>
      <View style={styles.radioGroup}>
        {['short_term', 'semester', 'annual'].map((term) => (
          <TouchableOpacity
            key={term}
            style={[
              styles.radioButton,
              leaseTerms === term && styles.radioButtonSelected,
            ]}
            onPress={() => setLeaseTerms(term as any)}
          >
            <Text
              style={[
                styles.radioText,
                leaseTerms === term && styles.radioTextSelected,
              ]}
            >
              {term.replace('_', ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Move-in Date * (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., 2024-08-15"
        value={moveInDate}
        onChangeText={setMoveInDate}
      />

      <View style={styles.checkboxContainer}>
        <TouchableOpacity
          style={styles.checkbox}
          onPress={() => setIsSudoAgent(!isSudoAgent)}
        >
          <View style={[styles.checkboxBox, isSudoAgent && styles.checkboxBoxChecked]}>
            {isSudoAgent && <Text style={styles.checkboxCheck}>✓</Text>}
          </View>
          <Text style={styles.checkboxLabel}>I'm a Sudo Agent (transferring lease)</Text>
        </TouchableOpacity>
      </View>

      {isSudoAgent && (
        <>
          <Text style={styles.label}>Reason for Leaving *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="e.g., Graduating in May"
            multiline
            numberOfLines={3}
            value={reasonLeaving}
            onChangeText={setReasonLeaving}
          />

          <View style={styles.checkboxContainer}>
            <TouchableOpacity
              style={styles.checkbox}
              onPress={() => setLeaseTransferable(!leaseTransferable)}
            >
              <View style={[styles.checkboxBox, leaseTransferable && styles.checkboxBoxChecked]}>
                {leaseTransferable && <Text style={styles.checkboxCheck}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>Lease is transferable</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Location & Amenities</Text>
      
      <Text style={styles.label}>Address *</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., 123 Washington Square, New York, NY"
        value={address}
        onChangeText={setAddress}
      />

      <Text style={styles.label}>Latitude *</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., 40.7308"
        keyboardType="numeric"
        value={latitude}
        onChangeText={setLatitude}
      />

      <Text style={styles.label}>Longitude *</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., -73.9973"
        keyboardType="numeric"
        value={longitude}
        onChangeText={setLongitude}
      />

      <Text style={styles.label}>Amenities</Text>
      <View style={styles.amenitiesContainer}>
        {availableAmenities.map((amenity) => (
          <TouchableOpacity
            key={amenity}
            style={[
              styles.amenityChip,
              amenities.includes(amenity) && styles.amenityChipSelected,
            ]}
            onPress={() => toggleAmenity(amenity)}
          >
            <Text
              style={[
                styles.amenityText,
                amenities.includes(amenity) && styles.amenityTextSelected,
              ]}
            >
              {amenity}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Description (optional)</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Describe your listing..."
        multiline
        numberOfLines={4}
        value={description}
        onChangeText={setDescription}
      />
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Photos & Video</Text>
      
      <Text style={styles.label}>Photos (up to 5)</Text>
      <TouchableOpacity style={styles.uploadButton} onPress={pickImages}>
        <Text style={styles.uploadButtonText}>
          {selectedPhotos.length > 0
            ? `${selectedPhotos.length} photo(s) selected`
            : 'Select Photos'}
        </Text>
      </TouchableOpacity>

      {selectedPhotos.length > 0 && (
        <View style={styles.photoList}>
          {selectedPhotos.map((photo, index) => (
            <View key={index} style={styles.photoItem}>
              <Text style={styles.photoText}>Photo {index + 1}</Text>
              <TouchableOpacity onPress={() => removePhoto(index)}>
                <Text style={styles.removeText}>Remove</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      <Text style={styles.label}>Video Tour (30-60 seconds, optional)</Text>
      <TouchableOpacity style={styles.uploadButton} onPress={pickVideo}>
        <Text style={styles.uploadButtonText}>
          {selectedVideo ? 'Video selected' : 'Select Video'}
        </Text>
      </TouchableOpacity>

      {selectedVideo && (
        <View style={styles.videoInfo}>
          <Text style={styles.videoText}>Video ready to upload</Text>
          <TouchableOpacity onPress={() => setSelectedVideo(null)}>
            <Text style={styles.removeText}>Remove</Text>
          </TouchableOpacity>
        </View>
      )}

      {uploadProgress > 0 && (
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>Uploading: {uploadProgress}%</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${uploadProgress}%` }]} />
          </View>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Create Listing</Text>
        <Text style={styles.stepIndicator}>
          Step {currentStep} of {totalSteps}
        </Text>
      </View>

      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBarFill, { width: `${(currentStep / totalSteps) * 100}%` }]} />
      </View>

      <ScrollView style={styles.content}>
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
      </ScrollView>

      <View style={styles.footer}>
        {currentStep > 1 && (
          <TouchableOpacity
            style={[styles.button, styles.buttonSecondary]}
            onPress={handleBack}
            disabled={loading}
          >
            <Text style={styles.buttonSecondaryText}>Back</Text>
          </TouchableOpacity>
        )}

        {currentStep < totalSteps ? (
          <TouchableOpacity
            style={[styles.button, styles.buttonPrimary]}
            onPress={handleNext}
            disabled={loading}
          >
            <Text style={styles.buttonPrimaryText}>Next</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.button, styles.buttonPrimary]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonPrimaryText}>Create Listing</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  stepIndicator: {
    fontSize: 14,
    color: '#7F8C8D',
    marginTop: 4,
  },
  progressBarContainer: {
    height: 4,
    backgroundColor: '#E0E0E0',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#4A90E2',
  },
  content: {
    flex: 1,
  },
  stepContainer: {
    padding: 20,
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
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  radioGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  radioButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#fff',
  },
  radioButtonSelected: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  radioText: {
    fontSize: 14,
    color: '#2C3E50',
    textTransform: 'capitalize',
  },
  radioTextSelected: {
    color: '#fff',
  },
  checkboxContainer: {
    marginTop: 12,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 4,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxBoxChecked: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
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
  amenitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  amenityChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#fff',
  },
  amenityChipSelected: {
    backgroundColor: '#50C878',
    borderColor: '#50C878',
  },
  amenityText: {
    fontSize: 14,
    color: '#2C3E50',
  },
  amenityTextSelected: {
    color: '#fff',
  },
  uploadButton: {
    backgroundColor: '#4A90E2',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  photoList: {
    marginTop: 12,
  },
  photoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 8,
  },
  photoText: {
    fontSize: 14,
    color: '#2C3E50',
  },
  removeText: {
    fontSize: 14,
    color: '#FF6B6B',
    fontWeight: '600',
  },
  videoInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginTop: 12,
  },
  videoText: {
    fontSize: 14,
    color: '#2C3E50',
  },
  progressContainer: {
    marginTop: 20,
  },
  progressText: {
    fontSize: 14,
    color: '#2C3E50',
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#50C878',
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: '#4A90E2',
  },
  buttonPrimaryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonSecondary: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#4A90E2',
  },
  buttonSecondaryText: {
    color: '#4A90E2',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default CreateListingScreen;
