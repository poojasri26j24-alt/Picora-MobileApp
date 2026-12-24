import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing, Typography } from '@/constants';
import { useAppTheme } from '@/stores/theme-store';
import type { SymbolName, ThemeMode } from '@/types';

const THEME_OPTIONS: { mode: ThemeMode; label: string; icon: SymbolName }[] = [
  {
    mode: 'system',
    label: 'Auto',
    icon: { ios: 'circle.lefthalf.filled', android: 'brightness_auto', web: 'brightness_auto' },
  },
  {
    mode: 'light',
    label: 'Light',
    icon: { ios: 'sun.max.fill', android: 'light_mode', web: 'light_mode' },
  },
  {
    mode: 'dark',
    label: 'Dark',
    icon: { ios: 'moon.fill', android: 'dark_mode', web: 'dark_mode' },
  },
];

export function ThemeIconButton() {
  const { isDark, colors, toggleTheme } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      hitSlop={8}
      onPress={toggleTheme}
      style={({ pressed }) => [
        styles.iconButton,
        {
          backgroundColor: colors.card,
          borderColor: colors.cardBorder,
          opacity: pressed ? 0.78 : 1,
        },
      ]}>
      <SymbolView
        name={
          isDark
            ? { ios: 'sun.max.fill', android: 'light_mode', web: 'light_mode' }
            : { ios: 'moon.fill', android: 'dark_mode', web: 'dark_mode' }
        }
        size={18}
        tintColor={isDark ? colors.warning : colors.primary}
      />
    </Pressable>
  );
}

export function ThemeSegmentedControl() {
  const { mode, colors, setMode } = useAppTheme();

  return (
    <View
      style={[
        styles.segmentTrack,
        {
          backgroundColor: colors.backgroundElement,
          borderColor: colors.cardBorder,
        },
      ]}>
      {THEME_OPTIONS.map((option) => {
        const active = mode === option.mode;
        return (
          <Pressable
            key={option.mode}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => setMode(option.mode)}
            style={({ pressed }) => [
              styles.segmentItem,
              active && {
                backgroundColor: colors.card,
                borderColor: colors.cardBorder,
                borderWidth: 1,
              },
              pressed && styles.pressed,
            ]}>
            <SymbolView
              name={option.icon}
              size={15}
              tintColor={active ? colors.primary : colors.textMuted}
            />
            <Text
              style={[
                styles.segmentLabel,
                { color: active ? colors.text : colors.textSecondary },
              ]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentTrack: {
    flexDirection: 'row',
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.one,
    gap: Spacing.one,
  },
  segmentItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.oneHalf,
    paddingVertical: Spacing.two,
    borderRadius: Radius.sm,
    minHeight: 40,
  },
  segmentLabel: {
    ...Typography.caption,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.78,
  },
});
