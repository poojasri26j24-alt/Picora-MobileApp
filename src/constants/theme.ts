/**
 * QUIZORA UI Theme Tokens
 * Harmonized light & dark palettes, readable typography, rounded geometry,
 * subtle shadows, consistent spacing, and responsive breakpoints.
 */

import '@/global.css';

import { Platform, type ViewStyle } from 'react-native';

export const Colors = {
  light: {
    text: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#64748B',
    background: '#F5F6FB',
    backgroundElement: '#ECEFF7',
    backgroundSelected: '#E1E6F5',
    card: '#FFFFFF',
    cardBorder: '#E6EAF3',
    primary: '#5B4BFF',
    primaryPressed: '#4938E6',
    primaryMuted: '#EEECFF',
    primaryForeground: '#FFFFFF',
    accent: '#10B981',
    accentMuted: '#E6F8F1',
    warning: '#F59E0B',
    warningMuted: '#FEF4E0',
    danger: '#EF4444',
    dangerMuted: '#FEECEB',
    info: '#3B82F6',
    infoMuted: '#EBF3FF',
    heroSurface: '#5242F5',
    heroGlow: '#6E60FF',
    heroSubtle: 'rgba(255, 255, 255, 0.16)',
    heroBorder: 'rgba(255, 255, 255, 0.24)',
    heroText: '#FFFFFF',
    heroTextMuted: 'rgba(255, 255, 255, 0.86)',
    shadowColor: '#0F172A',
  },
  dark: {
    text: '#F1F5FF',
    textSecondary: '#A8B2CC',
    textMuted: '#7E8AA6',
    background: '#090C16',
    backgroundElement: '#14192A',
    backgroundSelected: '#1F2640',
    card: '#121626',
    cardBorder: '#222842',
    primary: '#8276FF',
    primaryPressed: '#6F61F8',
    primaryMuted: 'rgba(130, 118, 255, 0.18)',
    primaryForeground: '#FFFFFF',
    accent: '#34D399',
    accentMuted: 'rgba(52, 211, 153, 0.16)',
    warning: '#FBBF24',
    warningMuted: 'rgba(251, 191, 36, 0.16)',
    danger: '#F87171',
    dangerMuted: 'rgba(248, 113, 113, 0.16)',
    info: '#60A5FA',
    infoMuted: 'rgba(96, 165, 250, 0.16)',
    heroSurface: '#4638DA',
    heroGlow: '#6356F0',
    heroSubtle: 'rgba(255, 255, 255, 0.14)',
    heroBorder: 'rgba(255, 255, 255, 0.2)',
    heroText: '#FFFFFF',
    heroTextMuted: 'rgba(255, 255, 255, 0.86)',
    shadowColor: '#000000',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
export type ColorPalette = typeof Colors.light | typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  oneHalf: 6,
  two: 8,
  twoHalf: 12,
  three: 16,
  threeHalf: 20,
  four: 24,
  fourHalf: 28,
  five: 32,
  six: 48,
} as const;

export const Radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 26,
  pill: 999,
} as const;

export const Typography = {
  display: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '700' as const,
    letterSpacing: -0.6,
    fontFamily: Fonts.sans,
  },
  heading: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '700' as const,
    letterSpacing: -0.3,
    fontFamily: Fonts.sans,
  },
  title: {
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '600' as const,
    letterSpacing: -0.1,
    fontFamily: Fonts.sans,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400' as const,
    fontFamily: Fonts.sans,
  },
  bodyMedium: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600' as const,
    fontFamily: Fonts.sans,
  },
  caption: {
    fontSize: 12.5,
    lineHeight: 17,
    fontWeight: '500' as const,
    fontFamily: Fonts.sans,
  },
  overline: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700' as const,
    letterSpacing: 0.9,
    fontFamily: Fonts.sans,
  },
} as const;

export const Breakpoints = {
  tablet: 680,
  wide: 960,
} as const;

export function getElevation(level: 'sm' | 'md' | 'hero', isDark: boolean): ViewStyle {
  if (Platform.OS === 'android') {
    return {
      elevation: level === 'hero' ? 6 : level === 'md' ? 3 : 1,
      shadowColor: isDark ? '#000000' : '#1E293B',
    };
  }

  if (level === 'hero') {
    return {
      shadowColor: isDark ? '#000000' : '#4338CA',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: isDark ? 0.42 : 0.24,
      shadowRadius: 20,
    };
  }

  if (level === 'md') {
    return {
      shadowColor: isDark ? '#000000' : '#0F172A',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: isDark ? 0.3 : 0.08,
      shadowRadius: 14,
    };
  }

  return {
    shadowColor: isDark ? '#000000' : '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDark ? 0.22 : 0.04,
    shadowRadius: 8,
  };
}

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 880;
