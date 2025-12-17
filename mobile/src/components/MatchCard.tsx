import React, { memo, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import { MatchResult } from '../services/match.service';

interface MatchCardProps {
  match: MatchResult;
  onPress: () => void;
}

const MatchCardComponent: React.FC<MatchCardProps> = ({ match, onPress }) => {
  // Memoize computed values
  const lifestyleTraits = useMemo(() => {
    const traits = [];
    
    if (!match.lifestyle.smoking) {
      traits.push({ icon: '🚭', text: 'Non-smoker' });
    }
    if (match.lifestyle.pets) {
      traits.push({ icon: '🐾', text: 'Pet-friendly' });
    }
    
    const sleepIcon = match.lifestyle.sleepHabits === 'night_owl' ? '🌙' :
                      match.lifestyle.sleepHabits === 'early_bird' ? '🌅' : '⏰';
    const sleepText = match.lifestyle.sleepHabits === 'night_owl' ? 'Night Owl' :
                      match.lifestyle.sleepHabits === 'early_bird' ? 'Early Bird' : 'Flexible';
    traits.push({ icon: sleepIcon, text: sleepText });
    
    return traits;
  }, [match.lifestyle]);

  const displayName = useMemo(() => {
    return match.age ? `${match.name}, ${match.age}` : match.name;
  }, [match.name, match.age]);

  const budgetText = useMemo(() => {
    return `$${match.budget.min} - $${match.budget.max}/mo`;
  }, [match.budget]);

  const distanceText = useMemo(() => {
    return match.distance !== undefined ? `📍 ${match.distance.toFixed(1)} miles away` : null;
  }, [match.distance]);
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.container}>
        {/* Profile Photo */}
        <View style={styles.photoContainer}>
          {match.photo ? (
            <FastImage
              source={{ 
                uri: match.photo,
                priority: FastImage.priority.normal,
              }}
              style={styles.photo}
              resizeMode={FastImage.resizeMode.cover}
            />
          ) : (
            <View style={[styles.photo, styles.photoPlaceholder]}>
              <Text style={styles.photoPlaceholderText}>
                {match.name.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
        </View>

        {/* Match Info */}
        <View style={styles.infoContainer}>
          <View style={styles.headerRow}>
            <Text style={styles.name}>{displayName}</Text>
            {match.verifiedStudent && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>✓ Student</Text>
              </View>
            )}
          </View>

          {/* Compatibility Score */}
          <View style={styles.scoreContainer}>
            <View style={styles.scoreBar}>
              <View
                style={[
                  styles.scoreBarFill,
                  { width: `${match.compatibilityScore}%` },
                ]}
              />
            </View>
            <Text style={styles.scoreText}>{match.compatibilityScore}% Match</Text>
          </View>

          {/* Budget */}
          <Text style={styles.budget}>{budgetText}</Text>

          {/* Lifestyle Traits */}
          <View style={styles.traitsContainer}>
            {lifestyleTraits.map((trait, index) => (
              <View key={index} style={styles.trait}>
                <Text style={styles.traitText}>
                  {trait.icon} {trait.text}
                </Text>
              </View>
            ))}
          </View>

          {/* University or Industry */}
          {match.university && (
            <Text style={styles.detail}>🎓 {match.university}</Text>
          )}
          {match.major && (
            <Text style={styles.detail}>📚 {match.major}</Text>
          )}
          {match.industry && (
            <Text style={styles.detail}>💼 {match.industry}</Text>
          )}

          {/* Distance */}
          {distanceText && (
            <Text style={styles.distance}>{distanceText}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

// Memoize the component to prevent unnecessary re-renders
export const MatchCard = memo(MatchCardComponent, (prevProps, nextProps) => {
  // Custom comparison function - only re-render if match data actually changed
  return (
    prevProps.match.userId === nextProps.match.userId &&
    prevProps.match.compatibilityScore === nextProps.match.compatibilityScore &&
    prevProps.match.photo === nextProps.match.photo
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
  },
  container: {
    flexDirection: 'row',
    padding: 16,
  },
  photoContainer: {
    marginRight: 16,
  },
  photo: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  photoPlaceholder: {
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
  },
  infoContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    flex: 1,
  },
  badge: {
    backgroundColor: '#50C878',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  scoreContainer: {
    marginBottom: 8,
  },
  scoreBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  scoreBarFill: {
    height: '100%',
    backgroundColor: '#4A90E2',
  },
  scoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A90E2',
  },
  budget: {
    fontSize: 14,
    color: '#2C3E50',
    marginBottom: 8,
    fontWeight: '500',
  },
  traitsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  trait: {
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 4,
  },
  traitText: {
    fontSize: 12,
    color: '#2C3E50',
  },
  detail: {
    fontSize: 13,
    color: '#6C757D',
    marginBottom: 2,
  },
  distance: {
    fontSize: 12,
    color: '#6C757D',
    marginTop: 4,
  },
});
