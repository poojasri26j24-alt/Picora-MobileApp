import { SymbolView } from 'expo-symbols';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, ProgressBar, SectionHeader, SurfaceCard } from '@/components';
import { BottomTabInset, MaxContentWidth, Radius, Spacing, Typography } from '@/constants';
import { WEEKLY_ACTIVITY } from '@/data';
import { useQuizzes, useResponsive } from '@/hooks';
import { learningService } from '@/services';
import { useAppTheme, useChallengeStore, useLibraryStore } from '@/stores';
import type { SymbolName } from '@/types';
import { clampProgress, formatNumber, formatStreak } from '@/utils';

const MAX_BAR_XP = Math.max(...WEEKLY_ACTIVITY.map((entry) => entry.xp));

export function ProgressScreen() {
  const { colors: theme } = useAppTheme();
  const {
    totalPoints,
    streakDays,
    totalQuizzesTaken,
    questionsAnswered,
    correctAnswers,
    incorrectAnswers,
    accuracyPercent,
    achievements,
  } = useChallengeStore();
  const { completedTopicIds } = useLibraryStore();
  const { horizontalPadding, sectionGap } = useResponsive();
  const insets = useSafeAreaInsets();
  const { categories, userStats } = useQuizzes();

  const totalTopicsCount = learningService.getAllTopics().length;
  const completedTopicsCount = completedTopicIds.length;
  const topicCompletionRatio = clampProgress(completedTopicsCount, totalTopicsCount);

  const metricCards: {
    id: string;
    label: string;
    value: string;
    sublabel: string;
    icon: SymbolName;
    tint: string;
    muted: string;
  }[] = [
    {
      id: 'total-quizzes',
      label: 'Total Quizzes',
      value: formatNumber(totalQuizzesTaken),
      sublabel: 'Attempts completed',
      icon: { ios: 'questionmark.circle.fill', android: 'quiz', web: 'quiz' },
      tint: theme.primary,
      muted: theme.primaryMuted,
    },
    {
      id: 'questions-answered',
      label: 'Questions Answered',
      value: formatNumber(questionsAnswered),
      sublabel: 'Across all quizzes',
      icon: { ios: 'list.bullet.rectangle', android: 'fact_check', web: 'fact_check' },
      tint: theme.info,
      muted: theme.infoMuted,
    },
    {
      id: 'correct-answers',
      label: 'Correct Answers',
      value: formatNumber(correctAnswers),
      sublabel: 'Right responses',
      icon: { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' },
      tint: theme.accent,
      muted: theme.accentMuted,
    },
    {
      id: 'incorrect-answers',
      label: 'Incorrect Answers',
      value: formatNumber(incorrectAnswers),
      sublabel: 'Missed responses',
      icon: { ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' },
      tint: theme.danger,
      muted: theme.dangerMuted,
    },
    {
      id: 'completed-topics',
      label: 'Completed Topics',
      value: `${completedTopicsCount}/${totalTopicsCount}`,
      sublabel: `${Math.round(topicCompletionRatio * 100)}% read`,
      icon: { ios: 'book.fill', android: 'auto_stories', web: 'auto_stories' },
      tint: theme.primary,
      muted: theme.primaryMuted,
    },
    {
      id: 'learning-streak',
      label: 'Learning Streak',
      value: formatStreak(streakDays),
      sublabel: 'Consecutive days',
      icon: {
        ios: 'flame.fill',
        android: 'local_fire_department',
        web: 'local_fire_department',
      },
      tint: theme.warning,
      muted: theme.warningMuted,
    },
  ];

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
            <Text style={[styles.overline, { color: theme.primary }]}>
              ANALYTICS & PERFORMANCE
            </Text>
            <Text style={[styles.title, { color: theme.text }]}>Progress Dashboard</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Live overview of your quiz accuracy, points, completed topics, and daily streak.
            </Text>
          </View>

          {/* Top Summary Strip: Accuracy, Total Points, Streak */}
          <SurfaceCard variant="elevated" style={styles.heroSummaryCard}>
            <View style={styles.heroMetricsRow}>
              <View style={styles.heroMetricCell}>
                <Text style={[styles.heroMetricValue, { color: theme.accent }]}>
                  {accuracyPercent}%
                </Text>
                <Text style={[styles.heroMetricLabel, { color: theme.textMuted }]}>
                  Accuracy
                </Text>
              </View>
              <View style={[styles.heroDivider, { backgroundColor: theme.cardBorder }]} />
              <View style={styles.heroMetricCell}>
                <Text style={[styles.heroMetricValue, { color: theme.primary }]}>
                  {formatNumber(totalPoints)}
                </Text>
                <Text style={[styles.heroMetricLabel, { color: theme.textMuted }]}>
                  Total Points
                </Text>
              </View>
              <View style={[styles.heroDivider, { backgroundColor: theme.cardBorder }]} />
              <View style={styles.heroMetricCell}>
                <Text style={[styles.heroMetricValue, { color: theme.warning }]}>
                  {formatStreak(streakDays)}
                </Text>
                <Text style={[styles.heroMetricLabel, { color: theme.textMuted }]}>Streak</Text>
              </View>
            </View>
            <View style={styles.accuracyBarBlock}>
              <View style={styles.accuracyHeader}>
                <Text style={[styles.accuracyLabel, { color: theme.textSecondary }]}>
                  Overall Accuracy
                </Text>
                <Badge label={`Level ${userStats.level}`} variant="primary" />
              </View>
              <ProgressBar progress={accuracyPercent / 100} color={theme.accent} height={8} />
            </View>
          </SurfaceCard>

          {/* 6-Card Breakdown Grid */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Performance Breakdown"
              subtitle="Updated automatically after every quiz & lesson"
            />
            <View style={styles.metricsGrid}>
              {metricCards.map((item) => (
                <SurfaceCard key={item.id} style={styles.metricCard}>
                  <View style={[styles.metricIcon, { backgroundColor: item.muted }]}>
                    <SymbolView name={item.icon} size={18} tintColor={item.tint} />
                  </View>
                  <Text style={[styles.metricValue, { color: theme.text }]}>{item.value}</Text>
                  <Text style={[styles.metricTitle, { color: theme.textSecondary }]}>
                    {item.label}
                  </Text>
                  <Text style={[styles.metricSub, { color: theme.textMuted }]}>
                    {item.sublabel}
                  </Text>
                </SurfaceCard>
              ))}
            </View>
          </View>

          {/* Weekly Activity Chart */}
          <SurfaceCard style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <View>
                <Text style={[styles.cardTitle, { color: theme.text }]}>Weekly Points</Text>
                <Text style={[styles.cardCaption, { color: theme.textMuted }]}>
                  {WEEKLY_ACTIVITY.reduce((sum, item) => sum + item.xp, 0)} XP earned this week
                </Text>
              </View>
              <Badge label="Last 7 days" variant="neutral" />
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

          {/* Topic Mastery by Category */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Category Mastery"
              subtitle="Completed topics across all 10 cultural subjects"
            />
            <SurfaceCard style={styles.masteryCard}>
              {categories.map((cat, index) => {
                const catTopics = learningService.getTopicsByCategory(cat.id);
                const doneCount = catTopics.filter((t) =>
                  completedTopicIds.includes(t.id),
                ).length;
                const ratio = clampProgress(doneCount, catTopics.length);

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
                        {doneCount}/{catTopics.length} topics
                      </Text>
                    </View>
                    <ProgressBar progress={ratio} color={cat.tint} height={7} />
                  </View>
                );
              })}
            </SurfaceCard>
          </View>

          {/* Achievement Badges */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Achievement Badges"
              subtitle="Unlock rewards as you complete challenges"
            />
            <View style={styles.badgeList}>
              {achievements.map((item) => (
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
                      name={item.icon}
                      size={20}
                      tintColor={item.unlocked ? theme[item.tintKey] : theme.textMuted}
                    />
                  </View>
                  <View style={styles.achievementText}>
                    <Text style={[styles.achievementTitle, { color: theme.text }]}>
                      {item.title}
                    </Text>
                    <Text style={[styles.achievementSubtitle, { color: theme.textSecondary }]}>
                      {item.description}
                    </Text>
                  </View>
                  <Badge
                    label={item.unlocked ? 'Unlocked' : item.progressLabel}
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
  heroSummaryCard: {
    gap: Spacing.three,
    padding: Spacing.threeHalf,
  },
  heroMetricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroMetricCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  heroMetricValue: {
    ...Typography.heading,
    fontSize: 22,
  },
  heroMetricLabel: {
    ...Typography.caption,
  },
  heroDivider: {
    width: 1,
    height: 30,
  },
  accuracyBarBlock: {
    gap: Spacing.oneHalf,
  },
  accuracyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  accuracyLabel: {
    ...Typography.caption,
    fontWeight: '600',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  metricCard: {
    width: '48.5%',
    flexGrow: 1,
    minWidth: 150,
    gap: Spacing.one,
    padding: Spacing.three,
  },
  metricIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  metricValue: {
    ...Typography.heading,
    fontSize: 22,
  },
  metricTitle: {
    ...Typography.bodyMedium,
    fontSize: 13.5,
  },
  metricSub: {
    ...Typography.caption,
    fontSize: 11.5,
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
