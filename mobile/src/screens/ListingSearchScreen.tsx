import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { ListingCard, ListingCardData } from '../components/ListingCard';
import listingService from '../services/listing.service';
import geoService, { University, CoworkingSpace } from '../services/geo.service';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ListingSearchScreenProps {
  navigation: any;
}

export const ListingSearchScreen: React.FC<ListingSearchScreenProps> = ({ navigation }) => {
  const [listings, setListings] = useState<ListingCardData[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showMapView, setShowMapView] = useState(false);
  
  // User role
  const [userRole, setUserRole] = useState<'student' | 'professional'>('student');
  
  // Filter states
  const [searchLocation, setSearchLocation] = useState('');
  const [radius, setRadius] = useState(5);
  const [minPrice, setMinPrice] = useState<number | undefined>();
  const [maxPrice, setMaxPrice] = useState<number | undefined>();
  const [selectedLeaseTerms, setSelectedLeaseTerms] = useState<string[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  
  // Location-specific filters
  const [universities, setUniversities] = useState<University[]>([]);
  const [selectedUniversity, setSelectedUniversity] = useState<University | null>(null);
  const [coworkingSpaces, setCoworkingSpaces] = useState<CoworkingSpace[]>([]);
  const [selectedCoworkingSpace, setSelectedCoworkingSpace] = useState<CoworkingSpace | null>(null);
  
  // Pagination
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    loadUserRole();
    loadLocationData();
  }, []);

  const loadUserRole = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      if (userData) {
        const user = JSON.parse(userData);
        setUserRole(user.role || 'student');
      }
    } catch (error) {
      console.error('Error loading user role:', error);
    }
  };

  const loadLocationData = async () => {
    try {
      const [universitiesData, coworkingData] = await Promise.all([
        geoService.getUniversities(),
        geoService.getCoworkingSpaces(),
      ]);
      setUniversities(universitiesData);
      setCoworkingSpaces(coworkingData);
    } catch (error) {
      console.error('Error loading location data:', error);
    }
  };

  const searchListings = async (resetPage = false) => {
    try {
      setLoading(true);
      const currentPage = resetPage ? 1 : page;
      
      const filters: any = {
        radius,
        page: currentPage,
        limit: 20,
      };

      // Add location filters based on user role and selection
      if (userRole === 'student' && selectedUniversity) {
        filters.latitude = selectedUniversity.latitude;
        filters.longitude = selectedUniversity.longitude;
      } else if (userRole === 'professional' && selectedCoworkingSpace) {
        filters.latitude = selectedCoworkingSpace.latitude;
        filters.longitude = selectedCoworkingSpace.longitude;
      }

      // Add price filters
      if (minPrice !== undefined) filters.minPrice = minPrice;
      if (maxPrice !== undefined) filters.maxPrice = maxPrice;

      // Add lease terms filter
      if (selectedLeaseTerms.length > 0) {
        filters.leaseTerms = selectedLeaseTerms;
      }

      // Add amenities filter
      if (selectedAmenities.length > 0) {
        filters.amenities = selectedAmenities;
      }

      const result = await listingService.searchListings(filters);
      
      if (resetPage) {
        setListings(result.listings);
        setPage(1);
      } else {
        setListings([...listings, ...result.listings]);
      }
      
      setHasMore(result.listings.length === filters.limit);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to search listings');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    searchListings(true);
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      setPage(page + 1);
      searchListings(false);
    }
  };

  const toggleLeaseTerms = (term: string) => {
    if (selectedLeaseTerms.includes(term)) {
      setSelectedLeaseTerms(selectedLeaseTerms.filter(t => t !== term));
    } else {
      setSelectedLeaseTerms([...selectedLeaseTerms, term]);
    }
  };

  const toggleAmenity = (amenity: string) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter(a => a !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
  };

  const renderFilters = () => {
    if (!showFilters) return null;

    return (
      <View style={styles.filtersContainer}>
        <ScrollView style={styles.filtersScroll}>
          {/* University dropdown for students */}
          {userRole === 'student' && (
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>University</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {universities.map((uni) => (
                  <TouchableOpacity
                    key={uni.university_id}
                    style={[
                      styles.chip,
                      selectedUniversity?.university_id === uni.university_id && styles.chipSelected,
                    ]}
                    onPress={() => setSelectedUniversity(uni)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selectedUniversity?.university_id === uni.university_id && styles.chipTextSelected,
                      ]}
                    >
                      {uni.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Coworking space dropdown for professionals */}
          {userRole === 'professional' && (
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Coworking Space</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {coworkingSpaces.slice(0, 10).map((space) => (
                  <TouchableOpacity
                    key={space.space_id}
                    style={[
                      styles.chip,
                      selectedCoworkingSpace?.space_id === space.space_id && styles.chipSelected,
                    ]}
                    onPress={() => setSelectedCoworkingSpace(space)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selectedCoworkingSpace?.space_id === space.space_id && styles.chipTextSelected,
                      ]}
                    >
                      {space.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Radius slider */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Distance: {radius} miles</Text>
            <View style={styles.radiusButtons}>
              {[1, 2, 3, 5].map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[styles.radiusButton, radius === r && styles.radiusButtonSelected]}
                  onPress={() => setRadius(r)}
                >
                  <Text style={[styles.radiusButtonText, radius === r && styles.radiusButtonTextSelected]}>
                    {r} mi
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Price range */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Price Range</Text>
            <View style={styles.priceInputs}>
              <TextInput
                style={styles.priceInput}
                placeholder="Min"
                keyboardType="numeric"
                value={minPrice?.toString() || ''}
                onChangeText={(text) => setMinPrice(text ? parseInt(text) : undefined)}
              />
              <Text style={styles.priceSeparator}>-</Text>
              <TextInput
                style={styles.priceInput}
                placeholder="Max"
                keyboardType="numeric"
                value={maxPrice?.toString() || ''}
                onChangeText={(text) => setMaxPrice(text ? parseInt(text) : undefined)}
              />
            </View>
          </View>

          {/* Lease terms */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Lease Terms</Text>
            <View style={styles.chipContainer}>
              {['short_term', 'semester', 'annual'].map((term) => (
                <TouchableOpacity
                  key={term}
                  style={[styles.chip, selectedLeaseTerms.includes(term) && styles.chipSelected]}
                  onPress={() => toggleLeaseTerms(term)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      selectedLeaseTerms.includes(term) && styles.chipTextSelected,
                    ]}
                  >
                    {term === 'short_term' ? 'Short-term' : term === 'semester' ? 'Semester' : 'Annual'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Amenities */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Amenities</Text>
            <View style={styles.chipContainer}>
              {['wifi', 'parking', 'laundry', 'gym', 'petFriendly', 'furnished'].map((amenity) => (
                <TouchableOpacity
                  key={amenity}
                  style={[styles.chip, selectedAmenities.includes(amenity) && styles.chipSelected]}
                  onPress={() => toggleAmenity(amenity)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      selectedAmenities.includes(amenity) && styles.chipTextSelected,
                    ]}
                  >
                    {amenity}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Apply button */}
          <TouchableOpacity style={styles.applyButton} onPress={handleSearch}>
            <Text style={styles.applyButtonText}>Apply Filters</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  };

  const renderListingItem = ({ item }: { item: ListingCardData }) => (
    <ListingCard
      listing={item}
      onPress={() => navigation.navigate('ListingDetail', { listingId: item.listing_id })}
    />
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Find Apartments</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setShowMapView(!showMapView)}
          >
            <Text style={styles.headerButtonText}>{showMapView ? '📋' : '🗺️'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setShowFilters(!showFilters)}
          >
            <Text style={styles.headerButtonText}>🔍</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Filters */}
      {renderFilters()}

      {/* Map view placeholder */}
      {showMapView && (
        <View style={styles.mapPlaceholder}>
          <Text style={styles.mapPlaceholderText}>
            🗺️ Map View Coming Soon
          </Text>
          <Text style={styles.mapPlaceholderSubtext}>
            Will show listing markers on an interactive map
          </Text>
        </View>
      )}

      {/* Listings */}
      {!showMapView && (
        <FlashList
          data={listings}
          renderItem={renderListingItem}
          keyExtractor={(item) => item.listing_id}
          estimatedItemSize={300}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={
            !loading ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No listings found</Text>
                <Text style={styles.emptySubtext}>Try adjusting your filters</Text>
              </View>
            ) : null
          }
          ListFooterComponent={
            loading ? (
              <View style={styles.loadingFooter}>
                <ActivityIndicator size="large" color="#4A90E2" />
              </View>
            ) : null
          }
        />
      )}

      {/* Initial search prompt */}
      {listings.length === 0 && !loading && (
        <View style={styles.initialPrompt}>
          <Text style={styles.initialPromptText}>
            {userRole === 'student' 
              ? 'Select a university and tap the search icon to find apartments'
              : 'Select a coworking space and tap the search icon to find apartments'}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  headerButtons: {
    flexDirection: 'row',
  },
  headerButton: {
    marginLeft: 12,
    padding: 8,
  },
  headerButtonText: {
    fontSize: 24,
  },
  filtersContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
    maxHeight: 400,
  },
  filtersScroll: {
    padding: 16,
  },
  filterSection: {
    marginBottom: 20,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 8,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#DEE2E6',
  },
  chipSelected: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  chipText: {
    fontSize: 14,
    color: '#495057',
  },
  chipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  radiusButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  radiusButton: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    paddingVertical: 12,
    marginHorizontal: 4,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DEE2E6',
  },
  radiusButtonSelected: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  radiusButtonText: {
    fontSize: 14,
    color: '#495057',
  },
  radiusButtonTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  priceInputs: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceInput: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#DEE2E6',
  },
  priceSeparator: {
    marginHorizontal: 12,
    fontSize: 16,
    color: '#6C757D',
  },
  applyButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  listContent: {
    paddingVertical: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6C757D',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ADB5BD',
  },
  loadingFooter: {
    paddingVertical: 20,
  },
  initialPrompt: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  initialPromptText: {
    fontSize: 16,
    color: '#6C757D',
    textAlign: 'center',
    lineHeight: 24,
  },
  mapPlaceholder: {
    height: 300,
    backgroundColor: '#E9ECEF',
    justifyContent: 'center',
    alignItems: 'center',
    margin: 16,
    borderRadius: 12,
  },
  mapPlaceholderText: {
    fontSize: 24,
    color: '#6C757D',
    marginBottom: 8,
  },
  mapPlaceholderSubtext: {
    fontSize: 14,
    color: '#ADB5BD',
  },
});
