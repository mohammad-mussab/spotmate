// PlayNearby Design System - Dark Theme with Neon Green

// Primary brand color - Neon green
const primary = '#B4FF00';
const primaryLight = '#CCFF33';
const primaryDark = '#9ACD32';

export const theme = {
  // Brand colors
  primary,
  primaryLight,
  primaryDark,

  // Text colors (inverted for dark mode)
  text: '#FFFFFF',
  textSecondary: '#9CA3AF',
  textMuted: '#6B7280',
  textOnPrimary: '#0a0a0a',

  // Background colors (dark)
  background: '#0a0a0a',
  surface: '#1a1a1a',
  surfaceHover: '#252525',

  // Border colors (subtle dark)
  border: '#2a2a2a',
  borderLight: '#333333',

  // Status colors
  success: '#22c55e',
  error: '#ef4444',
  warning: '#f59e0b',
  info: '#3b82f6',

  // Shadows
  shadow: 'rgba(0, 0, 0, 0.3)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// For backward compatibility with expo-router template
const tintColor = primary;

export default {
  light: {
    text: theme.text,
    background: theme.background,
    tint: tintColor,
    tabIconDefault: theme.textMuted,
    tabIconSelected: tintColor,
  },
  dark: {
    text: theme.text,
    background: theme.background,
    tint: tintColor,
    tabIconDefault: theme.textMuted,
    tabIconSelected: tintColor,
  },
};
