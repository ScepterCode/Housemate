import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { fadeIn, ANIMATION_DURATION } from '../utils/animations';

/**
 * Custom hook for screen transition animations
 * Automatically animates screen content on mount
 */
export function useScreenTransition(duration: number = ANIMATION_DURATION.normal) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      fadeIn(opacity, duration),
      Animated.timing(translateY, {
        toValue: 0,
        duration,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, translateY, duration]);

  return {
    opacity,
    translateY,
    animatedStyle: {
      opacity,
      transform: [{ translateY }],
    },
  };
}
