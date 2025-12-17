import React, { memo, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import FastImage from 'react-native-fast-image';

export interface ListingCardData {
  listing_id: string;
  rent: number;
  utilities: number;
  address: string;
  photos?: Array<{ photo_url: string }>;
  distance_miles?: number;
  commute_time?: string;
  walking_time?: string;
  transit_time?: string;
  lease_terms: string;
  is_sudo_agent?: boolean;
  amenities?: string[];
}

interface ListingCardProps {
  listing: ListingCardData;
  onPress: () => void;
}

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

const ListingCardComponent: React.FC<ListingCardProps> = ({ listing, onPress }) => {
  // Memoize computed values
  const totalRent = useMemo(() => {
    return listing.rent + (listing.utilities || 0);
  }, [listing.rent, listing.utilities]);

  const photoUrl = useMemo(() => {
    return listing.photos && listing.photos.length > 0 
      ? listing.photos[0].photo_url 
      : null;
  }, [listing.photos]);

  const leaseTermsText = useMemo(() => {
    return formatLeaseTerms(listing.lease_terms);
  }, [listing.lease_terms]);

  const distanceText = useMemo(() => {
    return listing.distance_miles !== undefined 
      ? `• ${listing.distance_miles.toFixed(1)} mi away`
      : null;
  }, [listing.distance_miles]);

  const displayedAmenities = useMemo(() => {
    return listing.amenities ? listing.amenities.slice(0, 3) : [];
  }, [listing.amenities]);

  const moreAmenitiesCount = useMemo(() => {
    return listing.amenities && listing.amenities.length > 3 
      ? listing.amenities.length - 3 
      : 0;
  }, [listing.amenities]);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      {photoUrl ? (
        <FastImage
          source={{ 
            uri: photoUrl,
            priority: FastImage.priority.normal,
          }}
          style={styles.photo}
          resizeMode={FastImage.resizeMode.cover}
        />
      ) : (
        <View style={[styles.photo, styles.placeholderPhoto]}>
          <Text style={styles.placeholderText}>🏠</Text>
        </View>
      )}
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.rent}>${totalRent}/mo</Text>
          {listing.is_sudo_agent && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Sudo Agent</Text>
            </View>
          )}
        </View>

        <Text style={styles.address} numberOfLines={2}>
          {listing.address}
        </Text>

        <View style={styles.details}>
          <Text style={styles.detailText}>{leaseTermsText}</Text>
          {distanceText && (
            <Text style={styles.detailText}>{distanceText}</Text>
          )}
        </View>

        {(listing.walking_time || listing.transit_time || listing.commute_time) && (
          <View style={styles.commuteContainer}>
            {listing.walking_time && (
              <Text style={styles.commute}>🚶 {listing.walking_time}</Text>
            )}
            {listing.transit_time && (
              <Text style={styles.commute}>🚇 {listing.transit_time}</Text>
            )}
            {!listing.walking_time && !listing.transit_time && listing.commute_time && (
              <Text style={styles.commute}>🚶 {listing.commute_time}</Text>
            )}
          </View>
        )}

        {displayedAmenities.length > 0 && (
          <View style={styles.amenities}>
            {displayedAmenities.map((amenity, index) => (
              <View key={index} style={styles.amenityChip}>
                <Text style={styles.amenityText}>{amenity}</Text>
              </View>
            ))}
            {moreAmenitiesCount > 0 && (
              <Text style={styles.moreAmenities}>
                +{moreAmenitiesCount} more
              </Text>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

// Memoize the component to prevent unnecessary re-renders
export const ListingCard = memo(ListingCardComponent, (prevProps, nextProps) => {
  // Custom comparison function - only re-render if listing data actually changed
  return (
    prevProps.listing.listing_id === nextProps.listing.listing_id &&
    prevProps.listing.rent === nextProps.listing.rent &&
    prevProps.listing.photos === nextProps.listing.photos
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: 200,
    backgroundColor: '#E9ECEF',
  },
  placeholderPhoto: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 48,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  rent: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  badge: {
    backgroundColor: '#50C878',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  address: {
    fontSize: 16,
    color: '#495057',
    marginBottom: 8,
  },
  details: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#6C757D',
    marginRight: 8,
  },
  commuteContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  commute: {
    fontSize: 14,
    color: '#4A90E2',
    marginRight: 12,
  },
  amenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  amenityChip: {
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginTop: 4,
  },
  amenityText: {
    fontSize: 12,
    color: '#495057',
  },
  moreAmenities: {
    fontSize: 12,
    color: '#6C757D',
    marginTop: 4,
  },
});
