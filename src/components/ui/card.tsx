import { StyleSheet, View, type ViewProps } from 'react-native';

import { getElevation, Radius, Spacing } from '@/constants';
import { useAppTheme } from '@/stores/theme-store';

export type SurfaceCardProps = ViewProps & {
  padded?: boolean;
  variant?: 'default' | 'elevated' | 'tinted';
};

export function SurfaceCard({
  style,
  padded = true,
  variant = 'default',
  ...rest
}: SurfaceCardProps) {
  const { colors, isDark } = useAppTheme();

  const surfaceStyle =
    variant === 'tinted'
      ? { backgroundColor: colors.backgroundElement, borderColor: 'transparent' }
      : { backgroundColor: colors.card, borderColor: colors.cardBorder };

  const elevationStyle =
    variant === 'elevated' ? getElevation('md', isDark) : variant === 'default' ? getElevation('sm', isDark) : undefined;

  return (
    <View
      style={[
        styles.card,
        surfaceStyle,
        elevationStyle,
        padded && styles.padded,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  padded: {
    padding: Spacing.threeHalf,
  },
});
