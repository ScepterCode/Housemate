/**
 * Consistent spacing system based on 4px grid
 * Provides predictable and harmonious spacing throughout the app
 */

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
};

/**
 * Minimum touch target size for accessibility (44x44 points on iOS, 48x48 dp on Android)
 */
export const touchTarget = {
  minHeight: 44,
  minWidth: 44,
};

/**
 * Common padding values
 */
export const padding = {
  screen: spacing.base, // Standard screen padding
  card: spacing.base, // Card content padding
  button: {
    horizontal: spacing.lg,
    vertical: spacing.md,
  },
  input: {
    horizontal: spacing.base,
    vertical: spacing.md,
  },
};

/**
 * Common margin values
 */
export const margin = {
  section: spacing.xl, // Between major sections
  element: spacing.md, // Between related elements
  small: spacing.sm, // Between tightly related elements
};

/**
 * Border radius values
 */
export const borderRadius = {
  none: 0,
  sm: 4,
  base: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999, // For circular elements
};

export default spacing;
