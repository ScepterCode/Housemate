import { Animated, Easing } from 'react-native';

/**
 * Animation utilities for consistent and smooth transitions
 */

/**
 * Standard animation durations
 */
export const ANIMATION_DURATION = {
  fast: 150,
  normal: 250,
  slow: 350,
};

/**
 * Standard easing functions
 */
export const EASING = {
  easeInOut: Easing.bezier(0.4, 0.0, 0.2, 1),
  easeOut: Easing.bezier(0.0, 0.0, 0.2, 1),
  easeIn: Easing.bezier(0.4, 0.0, 1, 1),
  linear: Easing.linear,
  bounce: Easing.bounce,
};

/**
 * Fade in animation
 */
export function fadeIn(
  animatedValue: Animated.Value,
  duration: number = ANIMATION_DURATION.normal,
  toValue: number = 1
): Animated.CompositeAnimation {
  return Animated.timing(animatedValue, {
    toValue,
    duration,
    easing: EASING.easeOut,
    useNativeDriver: true,
  });
}

/**
 * Fade out animation
 */
export function fadeOut(
  animatedValue: Animated.Value,
  duration: number = ANIMATION_DURATION.normal,
  toValue: number = 0
): Animated.CompositeAnimation {
  return Animated.timing(animatedValue, {
    toValue,
    duration,
    easing: EASING.easeIn,
    useNativeDriver: true,
  });
}

/**
 * Scale animation (for button press feedback)
 */
export function scale(
  animatedValue: Animated.Value,
  toValue: number,
  duration: number = ANIMATION_DURATION.fast
): Animated.CompositeAnimation {
  return Animated.timing(animatedValue, {
    toValue,
    duration,
    easing: EASING.easeInOut,
    useNativeDriver: true,
  });
}

/**
 * Spring animation (for bouncy effects)
 */
export function spring(
  animatedValue: Animated.Value,
  toValue: number,
  config?: Animated.SpringAnimationConfig
): Animated.CompositeAnimation {
  return Animated.spring(animatedValue, {
    toValue,
    friction: 7,
    tension: 40,
    useNativeDriver: true,
    ...config,
  });
}

/**
 * Slide in from bottom animation
 */
export function slideInFromBottom(
  animatedValue: Animated.Value,
  duration: number = ANIMATION_DURATION.normal
): Animated.CompositeAnimation {
  return Animated.timing(animatedValue, {
    toValue: 0,
    duration,
    easing: EASING.easeOut,
    useNativeDriver: true,
  });
}

/**
 * Slide out to bottom animation
 */
export function slideOutToBottom(
  animatedValue: Animated.Value,
  toValue: number,
  duration: number = ANIMATION_DURATION.normal
): Animated.CompositeAnimation {
  return Animated.timing(animatedValue, {
    toValue,
    duration,
    easing: EASING.easeIn,
    useNativeDriver: true,
  });
}

/**
 * Pulse animation (for attention-grabbing effects)
 */
export function pulse(
  animatedValue: Animated.Value,
  minScale: number = 0.95,
  maxScale: number = 1.05,
  duration: number = ANIMATION_DURATION.slow
): Animated.CompositeAnimation {
  return Animated.loop(
    Animated.sequence([
      Animated.timing(animatedValue, {
        toValue: maxScale,
        duration: duration / 2,
        easing: EASING.easeInOut,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: minScale,
        duration: duration / 2,
        easing: EASING.easeInOut,
        useNativeDriver: true,
      }),
    ])
  );
}

/**
 * Shake animation (for error feedback)
 */
export function shake(
  animatedValue: Animated.Value,
  distance: number = 10
): Animated.CompositeAnimation {
  return Animated.sequence([
    Animated.timing(animatedValue, {
      toValue: distance,
      duration: 50,
      useNativeDriver: true,
    }),
    Animated.timing(animatedValue, {
      toValue: -distance,
      duration: 50,
      useNativeDriver: true,
    }),
    Animated.timing(animatedValue, {
      toValue: distance,
      duration: 50,
      useNativeDriver: true,
    }),
    Animated.timing(animatedValue, {
      toValue: 0,
      duration: 50,
      useNativeDriver: true,
    }),
  ]);
}

/**
 * Rotate animation
 */
export function rotate(
  animatedValue: Animated.Value,
  duration: number = 1000
): Animated.CompositeAnimation {
  return Animated.loop(
    Animated.timing(animatedValue, {
      toValue: 1,
      duration,
      easing: Easing.linear,
      useNativeDriver: true,
    })
  );
}

/**
 * Stagger animation (for list items)
 */
export function stagger(
  animations: Animated.CompositeAnimation[],
  delay: number = 50
): Animated.CompositeAnimation {
  return Animated.stagger(delay, animations);
}

/**
 * Parallel animation (run multiple animations simultaneously)
 */
export function parallel(
  animations: Animated.CompositeAnimation[]
): Animated.CompositeAnimation {
  return Animated.parallel(animations);
}

/**
 * Sequence animation (run animations one after another)
 */
export function sequence(
  animations: Animated.CompositeAnimation[]
): Animated.CompositeAnimation {
  return Animated.sequence(animations);
}
