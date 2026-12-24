import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Badge,
  SectionHeader,
  SurfaceCard,
  ThemeSegmentedControl,
} from '@/components';
import {
  APP_NAME,
  APP_TAGLINE,
  APP_VERSION,
  BottomTabInset,
  MaxContentWidth,
  Radius,
  Spacing,
  Typography,
} from '@/constants';
import { PHASE_ROADMAP } from '@/data';
import { useQuizzes, useResponsive } from '@/hooks';
import { useAppTheme, useLibraryStore } from '@/stores';
import { formatNumber, formatStreak } from '@/utils';

export function ProfileScreen() {
  const { colors: theme, isDark } = useAppTheme();
  const { horizontalPadding, sectionGap } = useResponsive();
  const insets = useSafeAreaInsets();
  const { userStats } = useQuizzes();
  const { bookmarkedTopicIds } = useLibraryStore();

  const bottomPadding =
    (Platform.OS === 'web' ? 96 : insets.bottom + BottomTabInset) + Spacing.four;

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, Spacing.three) + Spacing.twoHalf,
            paddingBottom: bottomPadding,
            paddingHorizontal: horizontalPadding,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={[styles.inner, { gap: sectionGap }]}>
          <View style={styles.header}>
            <Text style={[styles.overline, { color: theme.primary }]}>ACCOUNT & PREFERENCES</Text>
            <Text style={[styles.title, { color: theme.text }]}>Profile</Text>
          </View>

          {/* Identity Card */}
          <SurfaceCard variant="elevated" style={styles.profileCard}>
            <View
              style={[
                styles.avatar,
                { backgroundColor: theme.primaryMuted, borderColor: theme.primary },
              ]}>
              <Text style={[styles.avatarText, { color: theme.primary }]}>
                {userStats.initials}
              </Text>
            </View>
            <View style={styles.profileBody}>
              <View style={styles.nameRow}>
                <Text style={[styles.displayName, { color: theme.text }]}>
                  {userStats.displayName}
                </Text>
                <Badge label={`Level ${userStats.level}`} variant="primary" />
              </View>
              <Text style={[styles.profileMeta, { color: theme.textSecondary }]}>
                {formatStreak(userStats.streakDays)} streak • {formatNumber(userStats.totalXp)} XP •{' '}
                {userStats.accuracyPercent}% accuracy
              </Text>
            </View>
          </SurfaceCard>

          {/* Theme Switcher */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Appearance"
              subtitle={`Active theme: ${isDark ? 'Dark' : 'Light'}`}
            />
            <SurfaceCard style={styles.cardGroup}>
              <ThemeSegmentedControl />
            </SurfaceCard>
          </View>

          {/* Quick Links */}
          <View style={styles.sectionBlock}>
            <SectionHeader title="Quick Navigation" />
            <SurfaceCard style={styles.menuCard}>
              <Pressable
                onPress={() => router.push('/learn')}
                style={({ pressed }) => [
                  styles.menuRow,
                  { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: theme.cardBorder },
                  pressed && styles.pressed,
                ]}>
                <View style={[styles.menuIcon, { backgroundColor: theme.primaryMuted }]}>
                  <SymbolView
                    name={{ ios: 'book.fill', android: 'menu_book', web: 'menu_book' }}
                    size={18}
                    tintColor={theme.primary}
                  />
                </View>
                <Text style={[styles.menuLabel, { color: theme.text }]}>Learning Tracks</Text>
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  size={18}
                  tintColor={theme.textMuted}
                />
              </Pressable>

              <Pressable
                onPress={() => router.push('/learn')}
                style={({ pressed }) => [
                  styles.menuRow,
                  { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: theme.cardBorder },
                  pressed && styles.pressed,
                ]}>
                <View style={[styles.menuIcon, { backgroundColor: theme.infoMuted }]}>
                  <SymbolView
                    name={{ ios: 'bookmark.fill', android: 'bookmark', web: 'bookmark' }}
                    size={18}
                    tintColor={theme.info}
                  />
                </View>
                <Text style={[styles.menuLabel, { color: theme.text }]}>Saved Topics</Text>
                <Badge label={`${bookmarkedTopicIds.length}`} variant="primary" />
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  size={18}
                  tintColor={theme.textMuted}
                />
              </Pressable>

              <Pressable
                onPress={() => router.push('/progress')}
                style={({ pressed }) => [
                  styles.menuRow,
                  { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: theme.cardBorder },
                  pressed && styles.pressed,
                ]}>
                <View style={[styles.menuIcon, { backgroundColor: theme.accentMuted }]}>
                  <SymbolView
                    name={{ ios: 'chart.bar.fill', android: 'bar_chart', web: 'bar_chart' }}
                    size={18}
                    tintColor={theme.accent}
                  />
                </View>
                <Text style={[styles.menuLabel, { color: theme.text }]}>Weekly Progress</Text>
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  size={18}
                  tintColor={theme.textMuted}
                />
              </Pressable>

              <Pressable
                onPress={() => router.push('/quiz')}
                style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
                <View style={[styles.menuIcon, { backgroundColor: theme.warningMuted }]}>
                  <SymbolView
                    name={{ ios: 'questionmark.circle.fill', android: 'quiz', web: 'quiz' }}
                    size={18}
                    tintColor={theme.warning}
                  />
                </View>
                <Text style={[styles.menuLabel, { color: theme.text }]}>Quiz Hub</Text>
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  size={18}
                  tintColor={theme.textMuted}
                />
              </Pressable>
            </SurfaceCard>
          </View>

          {/* Roadmap */}
          <View style={styles.sectionBlock}>
            <SectionHeader title="Roadmap" subtitle="Planned QUIZORA releases" />
            <SurfaceCard style={styles.menuCard}>
              {PHASE_ROADMAP.map((item, index) => (
                <View
                  key={item.phase}
                  style={[
                    styles.roadmapRow,
                    index < PHASE_ROADMAP.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderColor: theme.cardBorder,
                    },
                  ]}>
                  <View style={styles.roadmapInfo}>
                    <Text style={[styles.roadmapPhase, { color: theme.primary }]}>
                      {item.phase}
                    </Text>
                    <Text style={[styles.roadmapTitle, { color: theme.text }]}>{item.title}</Text>
                  </View>
                  <Badge
                    label={item.status}
                    variant={
                      item.status === 'Active'
                        ? 'accent'
                        : item.status === 'Next'
                          ? 'primary'
                          : 'neutral'
                    }
                  />
                </View>
              ))}
            </SurfaceCard>
          </View>

          {/* About Footer */}
          <SurfaceCard variant="tinted" style={styles.aboutCard}>
            <Text style={[styles.aboutTitle, { color: theme.text }]}>
              {APP_NAME} v{APP_VERSION}
            </Text>
            <Text style={[styles.aboutTagline, { color: theme.textMuted }]}>{APP_TAGLINE}</Text>
          </SurfaceCard>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  header: {
    gap: Spacing.oneHalf,
  },
  overline: {
    ...Typography.overline,
  },
  title: {
    ...Typography.display,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.threeHalf,
    padding: Spacing.four,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: Radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '800',
  },
  profileBody: {
    flex: 1,
    gap: Spacing.one,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
  displayName: {
    ...Typography.heading,
  },
  profileMeta: {
    ...Typography.caption,
  },
  sectionBlock: {
    gap: Spacing.twoHalf,
  },
  cardGroup: {
    padding: Spacing.three,
  },
  menuCard: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.threeHalf,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    ...Typography.title,
    flex: 1,
  },
  roadmapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.twoHalf,
    gap: Spacing.two,
  },
  roadmapInfo: {
    flex: 1,
    gap: 2,
  },
  roadmapPhase: {
    ...Typography.overline,
  },
  roadmapTitle: {
    ...Typography.bodyMedium,
  },
  aboutCard: {
    alignItems: 'center',
    gap: Spacing.half,
    paddingVertical: Spacing.three,
  },
  aboutTitle: {
    ...Typography.bodyMedium,
  },
  aboutTagline: {
    ...Typography.caption,
  },
  pressed: {
    opacity: 0.72,
  },
});
