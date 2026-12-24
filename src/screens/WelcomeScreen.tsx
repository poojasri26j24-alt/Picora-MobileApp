import { SymbolView } from 'expo-symbols';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Button, SurfaceCard, ThemeIconButton } from '@/components';
import { APP_NAME, APP_TAGLINE, Radius, Spacing, Typography } from '@/constants';
import { useAppTheme } from '@/stores';
import type { SymbolName } from '@/types';

export type WelcomeScreenProps = {
  onGetStarted: () => void;
  onExploreTopics: () => void;
};

const HIGHLIGHTS: {
  id: string;
  title: string;
  description: string;
  icon: SymbolName;
  tintKey: 'primary' | 'accent' | 'warning';
  mutedKey: 'primaryMuted' | 'accentMuted' | 'warningMuted';
}[] = [
  {
    id: 'culture',
    title: 'Explore Culture',
    description: 'Discover geography, history, science, and world ideas.',
    icon: { ios: 'globe.americas.fill', android: 'public', web: 'public' },
    tintKey: 'primary',
    mutedKey: 'primaryMuted',
  },
  {
    id: 'learn',
    title: 'Learn Daily',
    description: 'Bite-sized quizzes built for calm, steady mastery.',
    icon: { ios: 'graduationcap.fill', android: 'school', web: 'school' },
    tintKey: 'accent',
    mutedKey: 'accentMuted',
  },
  {
    id: 'play',
    title: 'Play & Grow',
    description: 'Keep streaks alive, earn XP, and track your accuracy.',
    icon: { ios: 'gamecontroller.fill', android: 'sports_esports', web: 'sports_esports' },
    tintKey: 'warning',
    mutedKey: 'warningMuted',
  },
];

export function WelcomeScreen({ onGetStarted, onExploreTopics }: WelcomeScreenProps) {
  const { colors: theme } = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <Animated.View
      entering={FadeIn.duration(420)}
      exiting={FadeOut.duration(320)}
      style={[styles.overlay, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, Spacing.three) + Spacing.two,
            paddingBottom: Math.max(insets.bottom, Spacing.four) + Spacing.three,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          {/* Top Bar */}
          <View style={styles.topBar}>
            <Badge label="Welcome" variant="primary" />
            <ThemeIconButton />
          </View>

          {/* Hero Identity */}
          <Animated.View
            entering={FadeInDown.delay(80).duration(520).springify().damping(18)}
            style={styles.heroBlock}>
            <View
              style={[
                styles.emblemOuter,
                { backgroundColor: theme.primaryMuted, borderColor: theme.cardBorder },
              ]}>
              <View style={[styles.emblemInner, { backgroundColor: theme.primary }]}>
                <SymbolView
                  name={{ ios: 'bolt.fill', android: 'bolt', web: 'bolt' }}
                  size={36}
                  tintColor="#FFFFFF"
                />
              </View>
            </View>

            <View style={styles.titleBlock}>
              <Text style={[styles.overline, { color: theme.primary }]}>WELCOME TO</Text>
              <Text style={[styles.title, { color: theme.text }]}>{APP_NAME}</Text>
              <Text style={[styles.tagline, { color: theme.textSecondary }]}>{APP_TAGLINE}</Text>
            </View>
          </Animated.View>

          {/* Clean Feature Highlights */}
          <Animated.View entering={FadeInDown.delay(180).duration(520).springify().damping(18)}>
            <SurfaceCard variant="elevated" style={styles.highlightsCard}>
              {HIGHLIGHTS.map((item, index) => (
                <View
                  key={item.id}
                  style={[
                    styles.highlightRow,
                    index < HIGHLIGHTS.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderColor: theme.cardBorder,
                    },
                  ]}>
                  <View
                    style={[
                      styles.highlightIcon,
                      { backgroundColor: theme[item.mutedKey] },
                    ]}>
                    <SymbolView
                      name={item.icon}
                      size={20}
                      tintColor={theme[item.tintKey]}
                    />
                  </View>
                  <View style={styles.highlightText}>
                    <Text style={[styles.highlightTitle, { color: theme.text }]}>
                      {item.title}
                    </Text>
                    <Text style={[styles.highlightDescription, { color: theme.textSecondary }]}>
                      {item.description}
                    </Text>
                  </View>
                </View>
              ))}
            </SurfaceCard>
          </Animated.View>

          {/* Actions */}
          <Animated.View
            entering={FadeInDown.delay(260).duration(520).springify().damping(18)}
            style={styles.actions}>
            <Button
              label="Get Started"
              variant="primary"
              icon={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
              onPress={onGetStarted}
              fullWidth
            />
            <Button
              label="Explore Topics"
              variant="secondary"
              onPress={onExploreTopics}
              fullWidth
            />
          </Animated.View>
        </View>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 900,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
  },
  inner: {
    width: '100%',
    maxWidth: 440,
    gap: Spacing.four,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroBlock: {
    alignItems: 'center',
    gap: Spacing.threeHalf,
    paddingVertical: Spacing.two,
  },
  emblemOuter: {
    width: 96,
    height: 96,
    borderRadius: 30,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemInner: {
    width: 72,
    height: 72,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    alignItems: 'center',
    gap: Spacing.oneHalf,
  },
  overline: {
    ...Typography.overline,
    letterSpacing: 1.8,
  },
  title: {
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '800',
    letterSpacing: 3,
    textAlign: 'center',
  },
  tagline: {
    ...Typography.title,
    fontWeight: '500',
    textAlign: 'center',
  },
  highlightsCard: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.threeHalf,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
  },
  highlightIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightText: {
    flex: 1,
    gap: 2,
  },
  highlightTitle: {
    ...Typography.title,
  },
  highlightDescription: {
    ...Typography.caption,
    lineHeight: 18,
  },
  actions: {
    gap: Spacing.twoHalf,
  },
});
