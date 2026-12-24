import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Radius, Spacing, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type BadgeVariant = 'primary' | 'accent' | 'warning' | 'danger' | 'info' | 'neutral' | 'hero';

export type BadgeProps = {
  label: string;
  variant?: BadgeVariant;
  style?: StyleProp<ViewStyle>;
};

export function Badge({ label, variant = 'neutral', style }: BadgeProps) {
  const theme = useTheme();

  const palette: Record<BadgeVariant, { bg: string; fg: string; border?: string }> = {
    primary: { bg: theme.primaryMuted, fg: theme.primary },
    accent: { bg: theme.accentMuted, fg: theme.accent },
    warning: { bg: theme.warningMuted, fg: theme.warning },
    danger: { bg: theme.dangerMuted, fg: theme.danger },
    info: { bg: theme.infoMuted, fg: theme.info },
    neutral: { bg: theme.backgroundElement, fg: theme.textSecondary },
    hero: { bg: theme.heroSubtle, fg: theme.heroText, border: theme.heroBorder },
  };

  const current = palette[variant];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: current.bg,
          borderColor: current.border ?? 'transparent',
          borderWidth: current.border ? 1 : 0,
        },
        style,
      ]}>
      <Text style={[styles.label, { color: current.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: Radius.pill,
    alignSelf: 'flex-start',
  },
  label: {
    ...Typography.caption,
    fontWeight: '600',
  },
});
