import { SymbolView } from 'expo-symbols';
import {
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Radius, Spacing, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { SymbolName } from '@/types/quiz';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'hero';

export type ButtonProps = Omit<PressableProps, 'style'> & {
  label: string;
  variant?: ButtonVariant;
  icon?: SymbolName;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  variant = 'primary',
  icon,
  fullWidth = false,
  disabled,
  style,
  ...rest
}: ButtonProps) {
  const theme = useTheme();

  const colors: Record<ButtonVariant, { bg: string; pressed: string; fg: string; border?: string }> = {
    primary: {
      bg: theme.primary,
      pressed: theme.primaryPressed,
      fg: theme.primaryForeground,
    },
    secondary: {
      bg: theme.backgroundElement,
      pressed: theme.backgroundSelected,
      fg: theme.text,
      border: theme.cardBorder,
    },
    ghost: {
      bg: 'transparent',
      pressed: theme.backgroundElement,
      fg: theme.primary,
    },
    hero: {
      bg: '#FFFFFF',
      pressed: 'rgba(255, 255, 255, 0.88)',
      fg: '#4338CA',
    },
  };

  const current = colors[variant];

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        fullWidth && styles.fullWidth,
        {
          backgroundColor: pressed ? current.pressed : current.bg,
          borderColor: current.border ?? 'transparent',
          borderWidth: current.border ? 1 : 0,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
      {...rest}>
      <Text style={[styles.label, { color: current.fg }]}>{label}</Text>
      {icon ? <SymbolView name={icon} size={16} tintColor={current.fg} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.threeHalf,
    paddingVertical: Spacing.twoHalf,
    borderRadius: Radius.md,
    minHeight: 44,
  },
  fullWidth: {
    width: '100%',
  },
  label: {
    ...Typography.bodyMedium,
    fontWeight: '700',
  },
});
