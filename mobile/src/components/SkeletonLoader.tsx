import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';

interface SkeletonLoaderProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}

/**
 * Animated skeleton loader for content placeholders
 */
export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 4,
  style,
}) => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
      accessibilityLabel="Loading content"
    />
  );
};

/**
 * Skeleton for match/listing cards
 */
export const SkeletonCard: React.FC = () => {
  return (
    <View style={styles.card} accessibilityLabel="Loading card">
      <SkeletonLoader width="100%" height={200} borderRadius={8} />
      <View style={styles.cardContent}>
        <SkeletonLoader width="70%" height={20} style={styles.spacing} />
        <SkeletonLoader width="50%" height={16} style={styles.spacing} />
        <SkeletonLoader width="90%" height={16} style={styles.spacing} />
        <View style={styles.row}>
          <SkeletonLoader width={80} height={32} borderRadius={16} />
          <SkeletonLoader width={80} height={32} borderRadius={16} style={{ marginLeft: 8 }} />
        </View>
      </View>
    </View>
  );
};

/**
 * Skeleton for list items
 */
export const SkeletonListItem: React.FC = () => {
  return (
    <View style={styles.listItem} accessibilityLabel="Loading list item">
      <SkeletonLoader width={60} height={60} borderRadius={30} />
      <View style={styles.listItemContent}>
        <SkeletonLoader width="80%" height={18} style={styles.spacing} />
        <SkeletonLoader width="60%" height={14} />
      </View>
    </View>
  );
};

/**
 * Skeleton for profile header
 */
export const SkeletonProfile: React.FC = () => {
  return (
    <View style={styles.profile} accessibilityLabel="Loading profile">
      <SkeletonLoader width={120} height={120} borderRadius={60} style={styles.profileImage} />
      <SkeletonLoader width="60%" height={24} style={styles.spacing} />
      <SkeletonLoader width="40%" height={16} style={styles.spacing} />
      <SkeletonLoader width="80%" height={16} style={styles.spacing} />
    </View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#E1E8ED',
  },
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
  cardContent: {
    padding: 16,
  },
  spacing: {
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    marginTop: 12,
  },
  listItem: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  listItemContent: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  profile: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  profileImage: {
    marginBottom: 16,
  },
});
