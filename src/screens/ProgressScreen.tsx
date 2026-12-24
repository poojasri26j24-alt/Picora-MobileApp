import { SymbolView } from 'expo-symbols';
import { useMemo } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, ProgressBar, SectionHeader, SurfaceCard } from '@/components';
import { BottomTabInset, MaxContentWidth, Radius, Spacing, Typography } from '@/constants';
import { useQuizzes, useResponsive } from '@/hooks';
import { analyticsService, learningService } from '@/services';
import { useAppTheme, useChallengeStore, useLibraryStore } from '@/stores';
import type { SymbolName } from '@/types';
import {
  clampProgress,
  formatDurationSeconds,
  formatNumber,
  formatStreak,
  formatXp,
  getDifficultyBadgeVariant,
} from '@/utils';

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
    quizHistory,
    achievements,
  } = useChallengeStore();
  const { completedTopicIds } = useLibraryStore();
  const { horizontalPadding, sectionGap } = useResponsive();
  const insets = useSafeAreaInsets();
  const { categories, userStats } = useQuizzes();

  const categoryPerformance = useMemo(
    () => analyticsService.getCategoryPerformance(quizHistory),
    [quizHistory],
  );
  const weeklyActivity = useMemo(
    () => analyticsService.getWeeklyActivity(quizHistory),
    [quizHistory],
  );
  const scoreImprovement = useMemo(
    () => analyticsService.getScoreImprovement(quizHistory),
    [quizHistory],
  );
  const learningCompletion = useMemo(
    () => analyticsService.getLearningCompletion(completedTopicIds),
    [completedTopicIds],
  );

  const maxWeeklyXp = Math.max(100, ...weeklyActivity.map((entry) => entry.xp));
  const totalWeeklyXp = weeklyActivity.reduce((sum, entry) => sum + entry.xp, 0);
  const totalWeeklyQuizzes = weeklyActivity.reduce((sum, entry) => sum + entry.quizzes, 0);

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
      value: `${learningCompletion.completedTopics}/${learningCompletion.totalTopics}`,
      sublabel: `${learningCompletion.completionPercent}% read`,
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
              Real-time charts, category scores, quiz history, and learning completion from your
              saved attempts.
            </Text>
          </View>

          {/* Top Summary Strip */}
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
              subtitle="Computed directly from your saved quiz & lesson records"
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

          {/* Weekly Activity Chart (from saved quiz timestamps) */}
          <SurfaceCard style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <View style={styles.chartTitleBlock}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>Weekly Activity</Text>
                <Text style={[styles.cardCaption, { color: theme.textMuted }]}>
                  {formatNumber(totalWeeklyXp)} XP across {totalWeeklyQuizzes} quizzes
                </Text>
              </View>
              <Badge label="7-Day Window" variant="primary" />
            </View>
            <View style={styles.barsRow}>
              {weeklyActivity.map((entry) => {
                const heightPercent =
                  entry.xp > 0 ? Math.max(10, Math.round((entry.xp / maxWeeklyXp) * 100)) : 4;
                const isActive = entry.xp > 0;
                const isPeak = entry.xp > 0 && entry.xp === maxWeeklyXp;

                return (
                  <View key={entry.dateKey} style={styles.barColumn}>
                    <Text style={[styles.barValueLabel, { color: theme.textMuted }]}>
                      {entry.xp > 0 ? entry.xp : ''}
                    </Text>
                    <View style={[styles.barTrack, { backgroundColor: theme.backgroundElement }]}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            height: `${heightPercent}%`,
                            backgroundColor: isPeak
                              ? theme.primary
                              : isActive
                                ? theme.info
                                : theme.cardBorder,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.barLabel, { color: theme.textMuted }]}>
                      {entry.dayLabel}
                    </Text>
                  </View>
                );
              })}
            </View>
          </SurfaceCard>

          {/* Score Improvement Trend */}
          <SurfaceCard style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <View style={styles.chartTitleBlock}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>Score Improvement</Text>
                <Text style={[styles.cardCaption, { color: theme.textMuted }]}>
                  Latest {scoreImprovement.latestAccuracy}% • Best {scoreImprovement.bestAccuracy}%
                </Text>
              </View>
              <Badge
                label={
                  scoreImprovement.deltaPercent > 0
                    ? `+${scoreImprovement.deltaPercent}% trend`
                    : scoreImprovement.deltaPercent < 0
                      ? `${scoreImprovement.deltaPercent}% trend`
                      : 'Steady'
                }
                variant={
                  scoreImprovement.deltaPercent > 0
                    ? 'accent'
                    : scoreImprovement.deltaPercent < 0
                      ? 'warning'
                      : 'neutral'
                }
              />
            </View>

            <View style={styles.barsRow}>
              {scoreImprovement.points.map((point) => (
                <View key={point.id} style={styles.barColumn}>
                  <Text style={[styles.barValueLabel, { color: theme.textMuted }]}>
                    {point.accuracyPercent}%
                  </Text>
                  <View style={[styles.barTrack, { backgroundColor: theme.backgroundElement }]}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: `${Math.max(10, point.accuracyPercent)}%`,
                          backgroundColor:
                            point.accuracyPercent >= 80
                              ? theme.accent
                              : point.accuracyPercent >= 60
                                ? theme.primary
                                : theme.warning,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.barLabel, { color: theme.textMuted }]}>{point.label}</Text>
                </View>
              ))}
            </View>
          </SurfaceCard>

          {/* Category-wise Performance Chart */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Category Performance"
              subtitle="Average accuracy across attempted categories"
            />
            <SurfaceCard style={styles.masteryCard}>
              {categoryPerformance.map((point, index) => (
                <View
                  key={point.categoryId}
                  style={[
                    styles.masteryRow,
                    index < categoryPerformance.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderColor: theme.cardBorder,
                    },
                  ]}>
                  <View style={styles.masteryTop}>
                    <Text style={[styles.masteryName, { color: theme.text }]} numberOfLines={1}>
                      {point.categoryName}
                    </Text>
                    <Text style={[styles.masteryCount, { color: point.tint }]}>
                      {point.averageAccuracy}% ({point.attempts}{' '}
                      {point.attempts === 1 ? 'quiz' : 'quizzes'})
                    </Text>
                  </View>
                  <ProgressBar
                    progress={point.averageAccuracy / 100}
                    color={point.tint}
                    height={8}
                  />
                </View>
              ))}
            </SurfaceCard>
          </View>

          {/* Learning Completion Statistics */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Learning Completion"
              subtitle={`${learningCompletion.completedTopics} of ${learningCompletion.totalTopics} topics (${learningCompletion.completionPercent}%) • ${learningCompletion.completedCategoriesCount} full categories`}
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

          {/* Quiz History */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Quiz History"
              subtitle={`${quizHistory.length} saved ${quizHistory.length === 1 ? 'attempt' : 'attempts'}`}
            />
            <View style={styles.badgeList}>
              {quizHistory.slice(0, 8).map((entry) => (
                <SurfaceCard key={entry.id} style={styles.historyCard}>
                  <View style={styles.historyTop}>
                    <View style={styles.historyBadges}>
                      <Badge label={entry.categoryName} variant="primary" />
                      <Badge
                        label={entry.difficulty}
                        variant={getDifficultyBadgeVariant(entry.difficulty)}
                      />
                    </View>
                    <Text
                      style={[
                        styles.historyAccuracy,
                        {
                          color:
                            entry.accuracyPercent >= 80
                              ? theme.accent
                              : entry.accuracyPercent >= 60
                                ? theme.primary
                                : theme.warning,
                        },
                      ]}>
                      {entry.accuracyPercent}%
                    </Text>
                  </View>

                  <Text style={[styles.historyTitle, { color: theme.text }]} numberOfLines={1}>
                    {entry.title}
                  </Text>

                  <View style={styles.historyFooter}>
                    <Text style={[styles.historyMeta, { color: theme.textMuted }]}>
                      Score {entry.score}/{entry.totalQuestions} •{' '}
                      {formatDurationSeconds(entry.timeTakenSeconds)}
                    </Text>
                    <Text style={[styles.historyXp, { color: theme.primary }]}>
                      {entry.xpEarned > 0 ? formatXp(entry.xpEarned) : 'Practice'}
                    </Text>
                  </View>
                </SurfaceCard>
              ))}
            </View>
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
  chartTitleBlock: {
    flex: 1,
    gap: 2,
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
    gap: Spacing.oneHalf,
    height: 150,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    height: '100%',
  },
  barValueLabel: {
    ...Typography.caption,
    fontSize: 10.5,
    minHeight: 14,
  },
  barTrack: {
    flex: 1,
    width: '72%',
    maxWidth: 26,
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
    gap: Spacing.two,
  },
  masteryName: {
    ...Typography.bodyMedium,
    flex: 1,
  },
  masteryCount: {
    ...Typography.caption,
    fontWeight: '700',
  },
  badgeList: {
    gap: Spacing.twoHalf,
  },
  historyCard: {
    gap: Spacing.oneHalf,
    padding: Spacing.three,
  },
  historyTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  historyBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.oneHalf,
    flexWrap: 'wrap',
    flex: 1,
  },
  historyAccuracy: {
    ...Typography.title,
    fontWeight: '800',
  },
  historyTitle: {
    ...Typography.title,
  },
  historyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  historyMeta: {
    ...Typography.caption,
  },
  historyXp: {
    ...Typography.caption,
    fontWeight: '700',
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
