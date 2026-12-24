import { SymbolView } from 'expo-symbols';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, ProgressBar, SectionHeader, SurfaceCard } from '@/components';
import { BottomTabInset, MaxContentWidth, Radius, Spacing, Typography } from '@/constants';
import { ACHIEVEMENTS, WEEKLY_ACTIVITY } from '@/data';
import { useQuizzes, useResponsive } from '@/hooks';
import { useAppTheme } from '@/stores';
import { clampProgress, formatNumber, formatStreak } from '@/utils';

const MAX_BAR_XP = Math.max(...WEEKLY_ACTIVITY.map((entry) => entry.xp));

export function ProgressScreen() {
  const { colors: theme } = useAppTheme();
  const { horizontalPadding, sectionGap } = useResponsive();
  const insets = useSafeAreaInsets();
  const { categories, userStats } = useQuizzes();

  const totalCompleted = categories.reduce((sum, cat) => sum + cat.completedQuizzes, 0);
  const totalQuizzes = categories.reduce((sum, cat) => sum + cat.totalQuizzes, 0);
  const overallProgress = clampProgress(totalCompleted, totalQuizzes);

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
            <Text style={[styles.overline, { color: theme.primary }]}>ANALYTICS & STREAKS</Text>
            <Text style={[styles.title, { color: theme.text }]}>Progress</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Track your weekly momentum, topic mastery, and earned milestones.
            </Text>
          </View>

          {/* Summary Row */}
          <View style={styles.statsRow}>
            <SurfaceCard style={styles.statCard}>
              <Text style={[styles.statValue, { color: theme.warning }]}>
                {formatStreak(userStats.streakDays)}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Streak</Text>
            </SurfaceCard>
            <SurfaceCard style={styles.statCard}>
              <Text style={[styles.statValue, { color: theme.primary }]}>
                {formatNumber(userStats.totalXp)}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Total XP</Text>
            </SurfaceCard>
            <SurfaceCard style={styles.statCard}>
              <Text style={[styles.statValue, { color: theme.accent }]}>
                {userStats.accuracyPercent}%
              </Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Accuracy</Text>
            </SurfaceCard>
          </View>

          {/* Weekly Activity Chart */}
          <SurfaceCard style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <View>
                <Text style={[styles.cardTitle, { color: theme.text }]}>Weekly XP</Text>
                <Text style={[styles.cardCaption, { color: theme.textMuted }]}>
                  {WEEKLY_ACTIVITY.reduce((sum, item) => sum + item.xp, 0)} XP earned this week
                </Text>
              </View>
              <Badge label={`Level ${userStats.level}`} variant="primary" />
            </View>
            <View style={styles.barsRow}>
              {WEEKLY_ACTIVITY.map((entry) => {
                const heightPercent = Math.round((entry.xp / MAX_BAR_XP) * 100);
                const isPeak = entry.xp === MAX_BAR_XP;
                return (
                  <View key={entry.day} style={styles.barColumn}>
                    <View style={[styles.barTrack, { backgroundColor: theme.backgroundElement }]}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            height: `${heightPercent}%`,
                            backgroundColor: isPeak ? theme.primary : theme.info,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.barLabel, { color: theme.textMuted }]}>{entry.day}</Text>
                  </View>
                );
              })}
            </View>
          </SurfaceCard>

          {/* Topic Mastery */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Topic Mastery"
              subtitle={`${totalCompleted} of ${totalQuizzes} quizzes completed (${Math.round(overallProgress * 100)}%)`}
            />
            <SurfaceCard style={styles.masteryCard}>
              {categories.map((cat, index) => {
                const ratio = clampProgress(cat.completedQuizzes, cat.totalQuizzes);
                return (
                  <View
                    key={cat.id}
                    style={[
                      styles.masteryRow,
                      index < categories.length - 1 && {
                        borderBottomWidth: StyleSheet.hairlineWidth,
                        borderColor: theme.cardBorder,
                      },
                    ]}>
                    <View style={styles.masteryTop}>
                      <Text style={[styles.masteryName, { color: theme.text }]}>{cat.name}</Text>
                      <Text style={[styles.masteryCount, { color: theme.textMuted }]}>
                        {Math.round(ratio * 100)}%
                      </Text>
                    </View>
                    <ProgressBar progress={ratio} color={cat.tint} height={7} />
                  </View>
                );
              })}
            </SurfaceCard>
          </View>

          {/* Achievements */}
          <View style={styles.sectionBlock}>
            <SectionHeader title="Achievements" subtitle="Unlock badges as you learn" />
            <View style={styles.badgeList}>
              {ACHIEVEMENTS.map((item) => (
                <SurfaceCard key={item.id} style={styles.achievementCard}>
                  <View
                    style={[
                      styles.achievementIcon,
                      {
                        backgroundColor: item.unlocked
                          ? theme[item.mutedKey]
                          : theme.backgroundElement,
                      },
                    ]}>
                    <SymbolView
                      name={{
                        ios: 'trophy.fill',
                        android: 'emoji_events',
                        web: 'emoji_events',
                      }}
                      size={20}
                      tintColor={item.unlocked ? theme[item.tintKey] : theme.textMuted}
                    />
                  </View>
                  <View style={styles.achievementText}>
                    <Text style={[styles.achievementTitle, { color: theme.text }]}>
                      {item.title}
                    </Text>
                    <Text style={[styles.achievementSubtitle, { color: theme.textSecondary }]}>
                      {item.subtitle}
                    </Text>
                  </View>
                  <Badge
                    label={item.unlocked ? 'Unlocked' : 'Locked'}
                    variant={item.unlocked ? 'accent' : 'neutral'}
                  />
                </SurfaceCard>
              ))}
            </View>
          </View>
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
  subtitle: {
    ...Typography.body,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.twoHalf,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.half,
    paddingVertical: Spacing.three,
  },
  statValue: {
    ...Typography.heading,
    fontSize: 21,
  },
  statLabel: {
    ...Typography.caption,
  },
  chartCard: {
    gap: Spacing.threeHalf,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  cardTitle: {
    ...Typography.title,
  },
  cardCaption: {
    ...Typography.caption,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.two,
    height: 132,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.oneHalf,
    height: '100%',
  },
  barTrack: {
    flex: 1,
    width: '72%',
    maxWidth: 28,
    borderRadius: Radius.pill,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: Radius.pill,
  },
  barLabel: {
    ...Typography.caption,
    fontSize: 11,
  },
  sectionBlock: {
    gap: Spacing.three,
  },
  masteryCard: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.threeHalf,
  },
  masteryRow: {
    paddingVertical: Spacing.twoHalf,
    gap: Spacing.two,
  },
  masteryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  masteryName: {
    ...Typography.bodyMedium,
  },
  masteryCount: {
    ...Typography.caption,
    fontWeight: '700',
  },
  badgeList: {
    gap: Spacing.twoHalf,
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  achievementIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementText: {
    flex: 1,
    gap: 2,
  },
  achievementTitle: {
    ...Typography.title,
  },
  achievementSubtitle: {
    ...Typography.caption,
  },
});
