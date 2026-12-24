import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type QuizoraLogoProps = {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
};

export function QuizoraLogo({ size = 'md', showWordmark = true }: QuizoraLogoProps) {
  const theme = useTheme();
  const boxSize = size === 'sm' ? 32 : size === 'lg' ? 56 : 38;
  const iconSize = size === 'sm' ? 18 : size === 'lg' ? 30 : 22;
  const fontSize = size === 'sm' ? 16 : size === 'lg' ? 28 : 20;

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.mark,
          {
            width: boxSize,
            height: boxSize,
            borderRadius: size === 'lg' ? Radius.lg : Radius.md,
            backgroundColor: theme.primary,
          },
        ]}>
        <SymbolView
          name={{ ios: 'bolt.fill', android: 'bolt', web: 'bolt' }}
          size={iconSize}
          tintColor="#FFFFFF"
        />
      </View>
      {showWordmark ? (
        <Text style={[styles.wordmark, { color: theme.text, fontSize }]}>
          QUIZ<Text style={{ color: theme.primary }}>ORA</Text>
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    fontWeight: '800',
    letterSpacing: 1.2,
  },
});
