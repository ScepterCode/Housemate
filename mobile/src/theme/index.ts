/**
 * Central theme configuration
 * Exports all theme-related constants for consistent styling
 */

export { colors, accessibleCombinations } from './colors';
export { typography, textStyles } from './typography';
export { spacing, touchTarget, padding, margin, borderRadius } from './spacing';

// Combined theme object
import { colors } from './colors';
import { typography } from './typography';
import { spacing } from './spacing';

export const theme = {
  colors,
  typography,
  spacing,
};

export default theme;
