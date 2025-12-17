import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
} from 'react-native';
import Video from 'react-native-video';
import listingService, { Listing } from '../services/listing.service';
import { messageService } from '../services/message.service';
import FeedbackModal from '../components/FeedbackModal';
import { useFeedback } from '../hooks/useFeedback';

const { width } = Dimensions.get('window');

interface ListingDetailScreenProps {
  navigation: any;
  route: any;
}

interface CommuteData {
  listing_id: string;
  destination: string;
  walking: {
    duration: number;
    durationText: string;
    distance: number;
    distanceText: string;
    formattedText: string;
  };
  transit: {
    duration: number;
    durationText: string;
    distance: number;
    distanceText: string;
    formattedText: string;
  };
}

export const ListingDetailScreen: React.FC<ListingDetailScreenProps> = ({ navigation, route }) => {
  const { listingId } = route.params;
  const [listing, setListing] = useState<Listing | null>(null);
  const [commute, setCommute] = useState<CommuteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [commuteLoading, setCommuteLoading] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [contactLoading, setContactLoading] = useState(false);
  const [videoPaused, setVideoPaused] = useState(true);
  const [videoWatched, setVideoWatched] = useState(false);
  const videoRef = useRef<any>(null);
  const feedback = useFeedback();

  useEffect(() => {
    loadListing();
    loadCommute();
  }, [listingId]);

  const loadListing = async () => {
    try {
      setLoading(true);
      const data = await listingService.getListingById(listingId);
      setListing(data);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load listing');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const loadCommute = async () => {
    try {
      setCommuteLoading(true);
      const data = await listingService.getListingCommute(listingId);
      setCommute(data);
    } catch (error: any) {
      // Commute data is optional, so we don't show an error
      console.log('Commute data not available:', error.message);
    } finally {
      setCommuteLoading(false);
    }
  };

  const formatLeaseTerms = (terms: string) => {
    switch (terms) {
      case 'short_term':
        return 'Short-term';
      case 'semester':
        return 'Semester';
      case 'annual':
        return 'Annual';
      default:
        return terms;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const handleContactPoster = async () => {
    if (!listing) return;

    try {
      setContactLoading(true);
      
      // Create or get conversation with the listing poster
      const conversation = await messageService.createConversation(listing.user_id);
      
      // Navigate to chat screen
      navigation.navigate('Chat', {
        conversationId: conversation.conversation_id,
        otherUserId: listing.user_id,
        otherUserName: conversation.other_user_name,
        otherUserPhoto: conversation.other_user_photo,
      });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to start conversation');
    } finally {
      setContactLoading(false);
    }
  };

  const renderPhotoItem = ({ item, index }: { item: { photo_url: string; display_order: number }; index: number }) => (
    <Image
      source={{ uri: item.photo_url }}
      style={styles.photo}
      resizeMode="cover"
    />
  );

  const onPhotoScroll = (event: any) => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const index = Math.floor(event.nativeEvent.contentOffset.x / slideSize);
    setCurrentPhotoIndex(index);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
      </View>
    );
  }

  if (!listing) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Listing not found</Text>
      </View>
    );
  }

  const totalRent = listing.rent + listing.utilities;

  return (
    <ScrollView style={styles.container}>
      {/* Photo Gallery */}
      {listing.photos && listing.photos.length > 0 ? (
        <View style={styles.photoContainer}>
          <FlatList
            data={listing.photos}
            renderItem={renderPhotoItem}
            keyExtractor={(item) => item.photo_id || item.photo_url}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={onPhotoScroll}
            scrollEventThrottle={16}
          />
          {listing.photos.length > 1 && (
            <View style={styles.photoIndicatorContainer}>
              {listing.photos.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.photoIndicator,
                    index === currentPhotoIndex && styles.photoIndicatorActive,
                  ]}
                />
              ))}
            </View>
          )}
        </View>
      ) : (
        <View style={styles.photoContainer}>
          <View style={styles.photoPlaceholder}>
            <Text style={styles.photoPlaceholderText}>🏠</Text>
            <Text style={styles.photoPlaceholderSubtext}>No photos available</Text>
          </View>
        </View>
      )}

      {/* Video Tour */}
      {listing.video_url && (
        <View style={styles.videoSection}>
          <Text style={styles.videoTitle}>Video Tour</Text>
          <TouchableOpacity 
            style={styles.videoWrapper}
            onPress={() => setVideoPaused(!videoPaused)}
            activeOpacity={1}
          >
            <Video
              ref={videoRef}
              source={{ uri: listing.video_url }}
              style={styles.video}
              controls={true}
              paused={videoPaused}
              resizeMode="contain"
              onError={(error) => console.error('Video error:', error)}
              onEnd={() => {
                if (!videoWatched) {
                  setVideoWatched(true);
                  // Show feedback prompt after video ends
                  setTimeout(() => {
                    feedback.showVideoTourFeedback(listingId);
                  }, 1000);
                }
              }}
            />
            {videoPaused && (
              <View style={styles.videoOverlay}>
                <View style={styles.playButton}>
                  <Text style={styles.playButtonText}>▶</Text>
                </View>
              </View>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Feedback Modal */}
      <FeedbackModal
        visible={feedback.visible}
        onClose={feedback.hideFeedback}
        feedbackType={feedback.config.feedbackType}
        title={feedback.config.title}
        metadata={feedback.config.metadata}
      />

      {/* Price and badges */}
      <View style={styles.priceSection}>
        <View>
          <Text style={styles.price}>${totalRent}/month</Text>
          <Text style={styles.priceBreakdown}>
            ${listing.rent} rent + ${listing.utilities} utilities
          </Text>
        </View>
        {listing.is_sudo_agent && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Sudo Agent</Text>
          </View>
        )}
      </View>

      {/* Address */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Location</Text>
        <Text style={styles.address}>{listing.address}</Text>
      </View>

      {/* Commute Information */}
      {commute && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Commute to {commute.destination}</Text>
          {commuteLoading ? (
            <ActivityIndicator size="small" color="#4A90E2" />
          ) : (
            <View style={styles.commuteContainer}>
              <View style={styles.commuteOption}>
                <Text style={styles.commuteIcon}>🚶</Text>
                <View style={styles.commuteDetails}>
                  <Text style={styles.commuteTitle}>Walking</Text>
                  <Text style={styles.commuteText}>{commute.walking.durationText}</Text>
                  <Text style={styles.commuteDistance}>{commute.walking.distanceText}</Text>
                </View>
              </View>
              <View style={styles.commuteOption}>
                <Text style={styles.commuteIcon}>🚇</Text>
                <View style={styles.commuteDetails}>
                  <Text style={styles.commuteTitle}>Transit</Text>
                  <Text style={styles.commuteText}>{commute.transit.durationText}</Text>
                  <Text style={styles.commuteDistance}>{commute.transit.distanceText}</Text>
                </View>
              </View>
            </View>
          )}
        </View>
      )}

      {/* Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Details</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Lease Terms:</Text>
          <Text style={styles.detailValue}>{formatLeaseTerms(listing.lease_terms)}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Move-in Date:</Text>
          <Text style={styles.detailValue}>{formatDate(listing.move_in_date)}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Deposit:</Text>
          <Text style={styles.detailValue}>${listing.deposit}</Text>
        </View>
        {listing.is_sudo_agent && listing.lease_transferable !== null && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Lease Transferable:</Text>
            <Text style={styles.detailValue}>{listing.lease_transferable ? 'Yes' : 'No'}</Text>
          </View>
        )}
      </View>

      {/* Sudo Agent Info */}
      {listing.is_sudo_agent && listing.reason_leaving && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Why I'm Leaving</Text>
          <Text style={styles.description}>{listing.reason_leaving}</Text>
        </View>
      )}

      {/* Description */}
      {listing.description && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{listing.description}</Text>
        </View>
      )}

      {/* Amenities */}
      {listing.amenities && listing.amenities.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Amenities</Text>
          <View style={styles.amenitiesContainer}>
            {listing.amenities.map((amenity, index) => (
              <View key={index} style={styles.amenityChip}>
                <Text style={styles.amenityText}>{amenity}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Contact Button */}
      <TouchableOpacity 
        style={styles.contactButton}
        onPress={handleContactPoster}
        disabled={contactLoading}
      >
        {contactLoading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Text style={styles.contactButtonText}>Contact Poster</Text>
        )}
      </TouchableOpacity>

      {/* Report Button */}
      <TouchableOpacity
        style={styles.reportButton}
        onPress={() =>
          navigation.navigate('Report', {
            listingId: listing.listing_id,
            reportType: 'listing',
          })
        }
      >
        <Text style={styles.reportButtonText}>🚩 Report Listing</Text>
      </TouchableOpacity>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
};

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
  },
  errorText: {
    fontSize: 18,
    color: '#6C757D',
  },
  photoContainer: {
    width: '100%',
    height: 300,
    backgroundColor: '#E9ECEF',
    position: 'relative',
  },
  photo: {
    width: width,
    height: 300,
  },
  photoIndicatorContainer: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: 4,
  },
  photoIndicatorActive: {
    backgroundColor: '#FFFFFF',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  photoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: {
    fontSize: 64,
    marginBottom: 8,
  },
  photoPlaceholderSubtext: {
    fontSize: 16,
    color: '#6C757D',
  },
  videoSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 8,
  },
  videoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 12,
  },
  videoWrapper: {
    position: 'relative',
    width: '100%',
    height: 200,
    borderRadius: 8,
    overflow: 'hidden',
  },
  video: {
    width: '100%',
    height: 200,
    backgroundColor: '#000000',
  },
  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  playButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButtonText: {
    fontSize: 24,
    color: '#4A90E2',
    marginLeft: 4,
  },
  priceSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  price: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  priceBreakdown: {
    fontSize: 14,
    color: '#6C757D',
    marginTop: 4,
  },
  badge: {
    backgroundColor: '#50C878',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E9ECEF',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 12,
  },
  address: {
    fontSize: 16,
    color: '#495057',
    lineHeight: 24,
  },
  commuteContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  commuteOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  commuteIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  commuteDetails: {
    flex: 1,
  },
  commuteTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 4,
  },
  commuteText: {
    fontSize: 16,
    color: '#4A90E2',
    fontWeight: '600',
  },
  commuteDistance: {
    fontSize: 12,
    color: '#6C757D',
    marginTop: 2,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F9FA',
  },
  detailLabel: {
    fontSize: 16,
    color: '#6C757D',
  },
  detailValue: {
    fontSize: 16,
    color: '#2C3E50',
    fontWeight: '500',
  },
  description: {
    fontSize: 16,
    color: '#495057',
    lineHeight: 24,
  },
  amenitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  amenityChip: {
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  amenityText: {
    fontSize: 14,
    color: '#495057',
  },
  contactButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    margin: 16,
    marginBottom: 8,
  },
  contactButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  reportButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  reportButtonText: {
    color: '#FF6B6B',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 32,
  },
});
