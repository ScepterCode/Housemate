import { AccessibilityInfo, Platform } from 'react-native';

/**
 * Accessibility utilities for screen readers and assistive technologies
 */

/**
 * Check if screen reader is enabled
 */
export async function isScreenReaderEnabled(): Promise<boolean> {
  try {
    return await AccessibilityInfo.isScreenReaderEnabled();
  } catch (error) {
    console.error('Error checking screen reader status:', error);
    return false;
  }
}

/**
 * Announce a message to screen readers
 * @param message Message to announce
 */
export function announceForAccessibility(message: string): void {
  AccessibilityInfo.announceForAccessibility(message);
}

/**
 * Set focus to an element (for screen readers)
 * @param reactTag React tag of the element
 */
export function setAccessibilityFocus(reactTag: number): void {
  if (Platform.OS === 'ios') {
    AccessibilityInfo.setAccessibilityFocus(reactTag);
  }
}

/**
 * Format currency for screen readers
 * @param amount Amount in dollars
 * @returns Formatted string for screen readers
 */
export function formatCurrencyForAccessibility(amount: number): string {
  return `${amount} dollars`;
}

/**
 * Format date for screen readers
 * @param date Date object or string
 * @returns Formatted string for screen readers
 */
export function formatDateForAccessibility(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format percentage for screen readers
 * @param percentage Percentage value (0-100)
 * @returns Formatted string for screen readers
 */
export function formatPercentageForAccessibility(percentage: number): string {
  return `${Math.round(percentage)} percent`;
}

/**
 * Create accessibility label for match card
 */
export function createMatchAccessibilityLabel(match: {
  name: string;
  age: number;
  compatibilityScore: number;
  budget: { min: number; max: number };
  university?: string;
  industry?: string;
}): string {
  const parts = [
    match.name,
    `${match.age} years old`,
    `${formatPercentageForAccessibility(match.compatibilityScore)} compatible`,
    `Budget ${formatCurrencyForAccessibility(match.budget.min)} to ${formatCurrencyForAccessibility(match.budget.max)}`,
  ];

  if (match.university) {
    parts.push(`Student at ${match.university}`);
  }

  if (match.industry) {
    parts.push(`Works in ${match.industry}`);
  }

  return parts.join(', ');
}

/**
 * Create accessibility label for listing card
 */
export function createListingAccessibilityLabel(listing: {
  rent: number;
  address: string;
  bedrooms?: number;
  bathrooms?: number;
  distance?: number;
}): string {
  const parts = [
    `${formatCurrencyForAccessibility(listing.rent)} per month`,
    listing.address,
  ];

  if (listing.bedrooms) {
    parts.push(`${listing.bedrooms} bedroom${listing.bedrooms > 1 ? 's' : ''}`);
  }

  if (listing.bathrooms) {
    parts.push(`${listing.bathrooms} bathroom${listing.bathrooms > 1 ? 's' : ''}`);
  }

  if (listing.distance !== undefined) {
    parts.push(`${listing.distance.toFixed(1)} miles away`);
  }

  return parts.join(', ');
}

/**
 * Accessibility roles for common UI elements
 */
export const AccessibilityRoles = {
  BUTTON: 'button' as const,
  LINK: 'link' as const,
  SEARCH: 'search' as const,
  IMAGE: 'image' as const,
  TEXT: 'text' as const,
  HEADER: 'header' as const,
  ALERT: 'alert' as const,
  CHECKBOX: 'checkbox' as const,
  RADIO: 'radio' as const,
  SWITCH: 'switch' as const,
  TAB: 'tab' as const,
  MENU: 'menu' as const,
  MENUITEM: 'menuitem' as const,
  PROGRESSBAR: 'progressbar' as const,
  ADJUSTABLE: 'adjustable' as const,
};

/**
 * Accessibility hints for common actions
 */
export const AccessibilityHints = {
  TAP_TO_OPEN: 'Tap to open',
  TAP_TO_SELECT: 'Tap to select',
  TAP_TO_VIEW: 'Tap to view details',
  TAP_TO_EDIT: 'Tap to edit',
  TAP_TO_DELETE: 'Tap to delete',
  TAP_TO_SEND: 'Tap to send',
  TAP_TO_CALL: 'Tap to call',
  TAP_TO_MESSAGE: 'Tap to message',
  DOUBLE_TAP_TO_ACTIVATE: 'Double tap to activate',
  SWIPE_TO_DELETE: 'Swipe left to delete',
  SWIPE_TO_REFRESH: 'Pull down to refresh',
};

/**
 * Check if color contrast meets WCAG 2.1 Level A standards
 * @param foreground Foreground color in hex
 * @param background Background color in hex
 * @returns True if contrast ratio is at least 3:1
 */
export function meetsContrastRequirements(
  foreground: string,
  background: string
): boolean {
  const ratio = calculateContrastRatio(foreground, background);
  return ratio >= 3.0; // WCAG 2.1 Level A minimum for large text
}

/**
 * Calculate contrast ratio between two colors
 * @param color1 First color in hex
 * @param color2 Second color in hex
 * @returns Contrast ratio
 */
function calculateContrastRatio(color1: string, color2: string): number {
  const l1 = getRelativeLuminance(color1);
  const l2 = getRelativeLuminance(color2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Get relative luminance of a color
 * @param hex Color in hex format
 * @returns Relative luminance (0-1)
 */
function getRelativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;

  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((val) => {
    const normalized = val / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : Math.pow((normalized + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Convert hex color to RGB
 * @param hex Color in hex format
 * @returns RGB object or null
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}
