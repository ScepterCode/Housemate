import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Image,
  Animated,
  StyleSheet,
  ImageStyle,
  ActivityIndicator,
} from 'react-native';
import { fadeIn } from '../utils/animations';
import { colors } from '../theme/colors';

interface ProgressiveImageProps {
  source: { uri: string };
  thumbnailSource?: { uri: string };
  style?: ImageStyle;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'center';
}

/**
 * Progressive image loading with fade-in animation
 * Shows loading indicator and optional thumbnail while loading
 */
export const ProgressiveImage: React.FC<ProgressiveImageProps> = ({
  source,
  thumbnailSource,
  style,
  resizeMode = 'cover',
}) => {
  const [loading, setLoading] = useState(true);
  const [thumbnailLoaded, setThumbnailLoaded] = useState(false);
  const imageOpacity = useRef(new Animated.Value(0)).current;
  const thumbnailOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (thumbnailLoaded) {
      fadeIn(thumbnailOpacity, 200).start();
    }
  }, [thumbnailLoaded, thumbnailOpacity]);

  const handleImageLoad = () => {
    setLoading(false);
    fadeIn(imageOpacity, 300).start();
  };

  return (
    <View style={[styles.container, style]}>
      {/* Loading indicator */}
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      )}

      {/* Thumbnail (low-res preview) */}
      {thumbnailSource && (
        <Animated.Image
          source={thumbnailSource}
          style={[
            styles.image,
            style,
            {
              opacity: thumbnailOpacity,
            },
          ]}
          resizeMode={resizeMode}
          onLoad={() => setThumbnailLoaded(true)}
          blurRadius={1}
        />
      )}

      {/* Full resolution image */}
      <Animated.Image
        source={source}
        style={[
          styles.image,
          style,
          {
            opacity: imageOpacity,
          },
        ]}
        resizeMode={resizeMode}
        onLoad={handleImageLoad}
        accessibilityRole="image"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
});
