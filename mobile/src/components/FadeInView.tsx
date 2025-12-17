import React, { useEffect, useRef, ReactNode } from 'react';
import { Animated, ViewStyle } from 'react-native';
import { fadeIn, ANIMATION_DURATION } from '../utils/animations';

interface FadeInViewProps {
  children: ReactNode;
  duration?: number;
  delay?: number;
  style?: ViewStyle;
}

/**
 * Component that fades in its children on mount
 */
export const FadeInView: React.FC<FadeInViewProps> = ({
  children,
  duration = ANIMATION_DURATION.normal,
  delay = 0,
  style,
}) => {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.delay(delay),
      fadeIn(opacity, duration),
    ]);

    animation.start();
  }, [opacity, duration, delay]);

  return (
    <Animated.View style={[style, { opacity }]}>
      {children}
    </Animated.View>
  );
};
