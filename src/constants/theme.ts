/**
 * QUIZORA Design System Tokens
 * Supports both light and dark color schemes for Android, iOS, and Web.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#101828',
    textSecondary: '#475467',
    textMuted: '#667085',
    background: '#F7F8FC',
    backgroundElement: '#EEF0F7',
    backgroundSelected: '#E2E6F3',
    card: '#FFFFFF',
    cardBorder: '#E4E7EC',
    primary: '#5B4BFF',
    primaryPressed: '#4938E6',
    primaryMuted: '#EFEDFF',
    primaryForeground: '#FFFFFF',
    accent: '#12B76A',
    accentMuted: '#E6F9F0',
    warning: '#F79009',
    warningMuted: '#FEF3E2',
    danger: '#F04438',
    dangerMuted: '#FEECEB',
    info: '#2E90FA',
    infoMuted: '#EAF4FF',
    heroSurface: '#5B4BFF',
    heroSubtle: 'rgba(255, 255, 255, 0.16)',
    heroBorder: 'rgba(255, 255, 255, 0.24)',
    heroText: '#FFFFFF',
    heroTextMuted: 'rgba(255, 255, 255, 0.84)',
  },
  dark: {
    text: '#F5F7FF',
    textSecondary: '#B4BCD0',
    textMuted: '#8892AA',
    background: '#0C0E18',
    backgroundElement: '#161A2B',
    backgroundSelected: '#222840',
    card: '#141827',
    cardBorder: '#242A40',
    primary: '#7C70FF',
    primaryPressed: '#6A5CFF',
    primaryMuted: 'rgba(124, 112, 255, 0.18)',
    primaryForeground: '#FFFFFF',
    accent: '#32D583',
    accentMuted: 'rgba(50, 213, 131, 0.16)',
    warning: '#FEC84B',
    warningMuted: 'rgba(254, 200, 75, 0.16)',
    danger: '#F97066',
    dangerMuted: 'rgba(249, 112, 102, 0.16)',
    info: '#53B1FD',
    infoMuted: 'rgba(83, 177, 253, 0.16)',
    heroSurface: '#4A3DE0',
    heroSubtle: 'rgba(255, 255, 255, 0.14)',
    heroBorder: 'rgba(255, 255, 255, 0.22)',
    heroText: '#FFFFFF',
    heroTextMuted: 'rgba(255, 255, 255, 0.84)',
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
  two: 8,
  twoHalf: 12,
  three: 16,
  threeHalf: 20,
  four: 24,
  five: 32,
  six: 48,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const Typography = {
  display: { fontSize: 30, lineHeight: 36, fontWeight: '700' as const, letterSpacing: -0.6 },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '700' as const, letterSpacing: -0.3 },
  title: { fontSize: 16, lineHeight: 22, fontWeight: '600' as const },
  body: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
  bodyMedium: { fontSize: 14, lineHeight: 20, fontWeight: '600' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const },
  overline: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 0.8 },
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
