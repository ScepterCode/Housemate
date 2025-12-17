import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Modal,
  TextInput,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { MatchCard } from '../components/MatchCard';
import matchService, { MatchSearchFilters, MatchResult } from '../services/match.service';
import { useAnalytics, useScreenTracking } from '../hooks/useAnalytics';
import { AnalyticsEvent, AnalyticsScreen } from '../services/analytics.service';

interface RoommateSearchScreenProps {
  navigation: any;
}

export const RoommateSearchScreen: React.FC<RoommateSearchScreenProps> = ({ navigation }) => {
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const { trackEvent } = useAnalytics();
  
  // Track screen view
  useScreenTracking(AnalyticsScreen.ROOMMATE_SEARCH);
  
  // Filter state
  const [filters, setFilters] = useState<MatchSearchFilters>({
    radius: 5,
    budgetMin: 0,
    budgetMax: 5000,
    page: 1,
    limit: 20,
  });

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await matchService.searchMatches(filters);
      setMatches(result.matches);
      
      // Track search performed
      trackEvent(AnalyticsEvent.MATCH_SEARCH_PERFORMED, {
        results_count: result.matches.length,
        radius: filters.radius,
        budget_min: filters.budgetMin,
        budget_max: filters.budgetMax,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to load matches');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilters = () => {
    setShowFilters(false);
    loadMatches();
  };

  const handleResetFilters = () => {
    setFilters({
      radius: 5,
      budgetMin: 0,
      budgetMax: 5000,
      page: 1,
      limit: 20,
    });
  };

  const handleMatchPress = (match: MatchResult) => {
    navigation.navigate('MatchDetail', { userId: match.userId });
  };

  const renderMatch = ({ item }: { item: MatchResult }) => (
    <MatchCard match={item} onPress={() => handleMatchPress(item)} />
  );

  const renderFilterModal = () => (
    <Modal
      visible={showFilters}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowFilters(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filters</Text>
            <TouchableOpacity onPress={() => setShowFilters(false)}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.filterScroll}>
            {/* Radius Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Distance (miles)</Text>
              <View style={styles.radiusButtons}>
                {[1, 2, 3, 5, 10].map((radius) => (
                  <TouchableOpacity
                    key={radius}
                    style={[
                      styles.radiusButton,
                      filters.radius === radius && styles.radiusButtonActive,
                    ]}
                    onPress={() => setFilters({ ...filters, radius })}
                  >
                    <Text
                      style={[
                        styles.radiusButtonText,
                        filters.radius === radius && styles.radiusButtonTextActive,
                      ]}
                    >
                      {radius}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Budget Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Budget Range</Text>
              <View style={styles.budgetInputs}>
                <View style={styles.budgetInput}>
                  <Text style={styles.budgetInputLabel}>Min</Text>
                  <TextInput
                    style={styles.input}
                    value={filters.budgetMin?.toString() || '0'}
                    onChangeText={(text) =>
                      setFilters({ ...filters, budgetMin: parseInt(text) || 0 })
                    }
                    keyboardType="numeric"
                    placeholder="0"
                  />
                </View>
                <Text style={styles.budgetSeparator}>-</Text>
                <View style={styles.budgetInput}>
                  <Text style={styles.budgetInputLabel}>Max</Text>
                  <TextInput
                    style={styles.input}
                    value={filters.budgetMax?.toString() || '5000'}
                    onChangeText={(text) =>
                      setFilters({ ...filters, budgetMax: parseInt(text) || 5000 })
                    }
                    keyboardType="numeric"
                    placeholder="5000"
                  />
                </View>
              </View>
            </View>

            {/* Smoking Preference */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Smoking</Text>
              <View style={styles.checkboxGroup}>
                <TouchableOpacity
                  style={styles.checkbox}
                  onPress={() =>
                    setFilters({
                      ...filters,
                      smoking: filters.smoking === false ? undefined : false,
                    })
                  }
                >
                  <View
                    style={[
                      styles.checkboxBox,
                      filters.smoking === false && styles.checkboxBoxChecked,
                    ]}
                  >
                    {filters.smoking === false && (
                      <Text style={styles.checkboxCheck}>✓</Text>
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>Non-smoker only</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Pets Preference */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Pets</Text>
              <View style={styles.checkboxGroup}>
                <TouchableOpacity
                  style={styles.checkbox}
                  onPress={() =>
                    setFilters({
                      ...filters,
                      pets: filters.pets === true ? undefined : true,
                    })
                  }
                >
                  <View
                    style={[
                      styles.checkboxBox,
                      filters.pets === true && styles.checkboxBoxChecked,
                    ]}
                  >
                    {filters.pets === true && (
                      <Text style={styles.checkboxCheck}>✓</Text>
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>Pet-friendly only</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Sleep Habits */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Sleep Habits</Text>
              <View style={styles.sleepHabitsButtons}>
                {[
                  { value: undefined, label: 'Any' },
                  { value: 'night_owl', label: 'Night Owl' },
                  { value: 'early_bird', label: 'Early Bird' },
                  { value: 'flexible', label: 'Flexible' },
                ].map((option) => (
                  <TouchableOpacity
                    key={option.label}
                    style={[
                      styles.sleepHabitButton,
                      filters.sleepHabits === option.value && styles.sleepHabitButtonActive,
                    ]}
                    onPress={() =>
                      setFilters({
                        ...filters,
                        sleepHabits: option.value as any,
                      })
                    }
                  >
                    <Text
                      style={[
                        styles.sleepHabitButtonText,
                        filters.sleepHabits === option.value &&
                          styles.sleepHabitButtonTextActive,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.resetButton}
              onPress={handleResetFilters}
            >
              <Text style={styles.resetButtonText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.applyButton}
              onPress={handleApplyFilters}
            >
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Find Roommates</Text>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(true)}
        >
          <Text style={styles.filterButtonText}>🔍 Filters</Text>
        </TouchableOpacity>
      </View>

      {/* Active Filters Display */}
      {(filters.radius !== 5 ||
        filters.budgetMin !== 0 ||
        filters.budgetMax !== 5000 ||
        filters.smoking !== undefined ||
        filters.pets !== undefined ||
        filters.sleepHabits !== undefined) && (
        <View style={styles.activeFilters}>
          <Text style={styles.activeFiltersText}>
            Active filters: {filters.radius} mi
            {filters.smoking === false && ', Non-smoker'}
            {filters.pets === true && ', Pet-friendly'}
            {filters.sleepHabits && `, ${filters.sleepHabits}`}
          </Text>
        </View>
      )}

      {/* Content */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#4A90E2" />
          <Text style={styles.loadingText}>Finding matches...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadMatches}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : matches.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>No matches found</Text>
          <Text style={styles.emptySubtext}>
            Try adjusting your filters to see more results
          </Text>
        </View>
      ) : (
        <FlashList
          data={matches}
          renderItem={renderMatch}
          keyExtractor={(item) => item.userId}
          estimatedItemSize={200}
          showsVerticalScrollIndicator={false}
        />
      )}

      {renderFilterModal()}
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
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  filterButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  filterButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  activeFilters: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  activeFiltersText: {
    fontSize: 12,
    color: '#1976D2',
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
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6C757D',
    textAlign: 'center',
  },
  listContent: {
    paddingVertical: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  closeButton: {
    fontSize: 24,
    color: '#6C757D',
  },
  filterScroll: {
    padding: 16,
  },
  filterSection: {
    marginBottom: 24,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 12,
  },
  radiusButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  radiusButton: {
    flex: 1,
    paddingVertical: 12,
    marginHorizontal: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  radiusButtonActive: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  radiusButtonText: {
    fontSize: 14,
    color: '#2C3E50',
  },
  radiusButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  budgetInputs: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  budgetInput: {
    flex: 1,
  },
  budgetInputLabel: {
    fontSize: 12,
    color: '#6C757D',
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  budgetSeparator: {
    marginHorizontal: 12,
    fontSize: 18,
    color: '#6C757D',
  },
  checkboxGroup: {
    marginTop: 8,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxBoxChecked: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  checkboxCheck: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#2C3E50',
  },
  sleepHabitsButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  sleepHabitButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 8,
    marginBottom: 8,
  },
  sleepHabitButtonActive: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  sleepHabitButtonText: {
    fontSize: 14,
    color: '#2C3E50',
  },
  sleepHabitButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  resetButton: {
    flex: 1,
    paddingVertical: 14,
    marginRight: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 16,
    color: '#6C757D',
    fontWeight: '600',
  },
  applyButton: {
    flex: 2,
    paddingVertical: 14,
    marginLeft: 8,
    borderRadius: 8,
    backgroundColor: '#4A90E2',
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
