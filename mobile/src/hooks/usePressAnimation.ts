import { useRef, useCallback } from 'react';
import { Animated } from 'react-native';
import { scale } from '../utils/animations';

/**
 * Custom hook for button press animations
 * Provides scale animation on press
 */
export function usePressAnimation(scaleMin: number = 0.95) {
  const scaleValue = useRef(new Animated.Value(1)).current;

  const handlePressIn = useCallback(() => {
    scale(scaleValue, scaleMin, 100).start();
  }, [scaleValue, scaleMin]);

  const handlePressOut = useCallback(() => {
    scale(scaleValue, 1, 100).start();
  }, [scaleValue]);

  return {
    scaleValue,
    handlePressIn,
    handlePressOut,
    animatedStyle: {
      transform: [{ scale: scaleValue }],
    },
  };
}
