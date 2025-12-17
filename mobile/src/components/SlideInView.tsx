import React, { useEffect, useRef, ReactNode } from 'react';
import { Animated, ViewStyle } from 'react-native';
import { slideInFromBottom, ANIMATION_DURATION } from '../utils/animations';

interface SlideInViewProps {
  children: ReactNode;
  duration?: number;
  delay?: number;
  distance?: number;
  style?: ViewStyle;
}

/**
 * Component that slides in its children from bottom on mount
 */
export const SlideInView: React.FC<SlideInViewProps> = ({
  children,
  duration = ANIMATION_DURATION.normal,
  delay = 0,
  distance = 50,
  style,
}) => {
  const translateY = useRef(new Animated.Value(distance)).current;

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.delay(delay),
      slideInFromBottom(translateY, duration),
    ]);

    animation.start();
  }, [translateY, duration, delay]);

  return (
    <Animated.View
      style={[
        style,
        {
          transform: [{ translateY }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};
