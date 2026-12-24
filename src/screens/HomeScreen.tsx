import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Badge,
  Button,
  ProgressBar,
  QuizoraLogo,
  QuizPreviewModal,
  SectionHeader,
  SurfaceCard,
  ThemeIconButton,
} from '@/components';
import {
  BottomTabInset,
  getElevation,
  MaxContentWidth,
  Radius,
  Spacing,
  Typography,
} from '@/constants';
import {
  DAILY_CULTURAL_CHALLENGE,
  DAILY_GOAL,
  POPULAR_TOPICS,
} from '@/data';
import { useQuizzes, useResponsive } from '@/hooks';
import { analyticsService, learningService } from '@/services';
import {
  useAppTheme,
  useChallengeStore,
  useLibraryStore,
  useUserProfile,
} from '@/stores';
import {
  clampProgress,
  formatDurationSeconds,
  formatNumber,
  formatStreak,
  formatXp,
} from '@/utils';

export function HomeScreen() {
  const { colors: theme, isDark } = useAppTheme();
  const { profile } = useUserProfile();
  const {
    totalPoints,
    streakDays,
    accuracyPercent,
    quizHistory,
    isChallengeCompleted,
  } = useChallengeStore();
  const { recentlyViewedIds, completedTopicIds, recordRecentlyViewed } = useLibraryStore();
  const { horizontalPadding, categoryColumns, sectionGap, isTablet } = useResponsive();
  const insets = useSafeAreaInsets();
  const {
    categories,
    dailyChallenge,
    userStats,
    previewQuiz,
    openPreview,
    closePreview,
  } = useQuizzes();

  const dailyDone = isChallengeCompleted(DAILY_CULTURAL_CHALLENGE.id);

  const bottomPadding =
    (Platform.OS === 'web' ? 96 : insets.bottom + BottomTabInset) + Spacing.four;

  const categoryGap = Spacing.twoHalf;
  const categoryItemBasis = categoryColumns === 3 ? '31.5%' : '47.5%';

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayStats = useMemo(() => {
    const todayEntries = quizHistory.filter(
      (entry) => entry.completedAt.slice(0, 10) === todayKey,
    );
    const earnedPointsToday = todayEntries.reduce((sum, entry) => sum + entry.xpEarned, 0);
    const completedQuizzesToday = todayEntries.length;
    const totalSecondsToday = todayEntries.reduce(
      (sum, entry) => sum + entry.timeTakenSeconds,
      0,
    );
    const completedMinutesToday =
      totalSecondsToday > 0 ? Math.max(1, Math.round(totalSecondsToday / 60)) : 0;

    return {
      earnedPointsToday,
      completedQuizzesToday,
      completedMinutesToday,
    };
  }, [quizHistory, todayKey]);

  const dailyGoalProgress = clampProgress(
    todayStats.earnedPointsToday,
    DAILY_GOAL.targetPointsToday,
  );
  const dailyGoalPercent = Math.round(dailyGoalProgress * 100);
  const remainingPoints = Math.max(
    0,
    DAILY_GOAL.targetPointsToday - todayStats.earnedPointsToday,
  );

  const weeklyActivity = useMemo(
    () => analyticsService.getWeeklyActivity(quizHistory),
    [quizHistory],
  );
  const maxWeeklyXp = Math.max(100, ...weeklyActivity.map((entry) => entry.xp));

  const continueLearningTopics = useMemo(() => {
    const allTopics = learningService.getAllTopics();
    const recent = learningService.getTopicsByIds(recentlyViewedIds);
    const uncompleted = allTopics.filter(
      (topic) =>
        !completedTopicIds.includes(topic.id) &&
        !recent.some((r) => r.id === topic.id),
    );
    return [...recent, ...uncompleted].slice(0, 4);
  }, [completedTopicIds, recentlyViewedIds]);

  const totalCompleted = categories.reduce((sum, cat) => sum + cat.completedQuizzes, 0);
  const totalQuizzes = categories.reduce((sum, cat) => sum + cat.totalQuizzes, 0);
  const overallProgress = clampProgress(totalCompleted, totalQuizzes);
  const overallPercent = Math.round(overallProgress * 100);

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
          {/* Top Bar */}
          <View style={styles.header}>
            <QuizoraLogo size="md" />
            <View style={styles.headerRight}>
              <ThemeIconButton />
              <Pressable
                accessibilityLabel="Open profile"
                onPress={() => router.push('/profile')}
                style={({ pressed }) => [
                  styles.avatar,
                  { backgroundColor: profile.avatarColor },
                  pressed && styles.pressed,
                ]}>
                <Text style={styles.avatarText}>{profile.initials}</Text>
              </Pressable>
            </View>
          </View>

          {/* 1. Welcome Message */}
          <View style={styles.greetingBlock}>
            <Text style={[styles.overline, { color: theme.primary }]}>
              LEVEL {userStats.level} • HOME DASHBOARD
            </Text>
            <Text style={[styles.displayTitle, { color: theme.text }]}>
              Welcome back, {profile.displayName}
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Explore culture, learn something new, and keep your streak glowing today.
            </Text>
          </View>

          {/* 2. Total Points & Key Metrics */}
          <View style={styles.statsRow}>
            <SurfaceCard style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: theme.primaryMuted }]}>
                <SymbolView
                  name={{ ios: 'bolt.fill', android: 'bolt', web: 'bolt' }}
                  size={18}
                  tintColor={theme.primary}
                />
              </View>
              <Text style={[styles.statValue, { color: theme.text }]}>
                {formatNumber(totalPoints)}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Total Points</Text>
            </SurfaceCard>

            <SurfaceCard style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: theme.warningMuted }]}>
                <SymbolView
                  name={{
                    ios: 'flame.fill',
                    android: 'local_fire_department',
                    web: 'local_fire_department',
                  }}
                  size={18}
                  tintColor={theme.warning}
                />
              </View>
              <Text style={[styles.statValue, { color: theme.text }]}>
                {formatStreak(streakDays)}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Streak</Text>
            </SurfaceCard>

            <SurfaceCard style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: theme.accentMuted }]}>
                <SymbolView
                  name={{
                    ios: 'checkmark.circle.fill',
                    android: 'check_circle',
                    web: 'check_circle',
                  }}
                  size={18}
                  tintColor={theme.accent}
                />
              </View>
              <Text style={[styles.statValue, { color: theme.text }]}>
                {accuracyPercent}%
              </Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Accuracy</Text>
            </SurfaceCard>
          </View>

          {/* 3. Daily Learning Goal */}
          <SurfaceCard variant="elevated" style={styles.goalCard}>
            <View style={styles.goalHeader}>
              <View style={styles.goalTitleRow}>
                <View style={[styles.goalIcon, { backgroundColor: theme.accentMuted }]}>
                  <SymbolView
                    name={{ ios: 'target', android: 'track_changes', web: 'track_changes' }}
                    size={20}
                    tintColor={theme.accent}
                  />
                </View>
                <View style={styles.goalTextBlock}>
                  <Text style={[styles.goalTitle, { color: theme.text }]}>
                    Daily Learning Goal
                  </Text>
                  <Text style={[styles.goalSubtitle, { color: theme.textMuted }]}>
                    {todayStats.completedMinutesToday}/{DAILY_GOAL.targetMinutes} min •{' '}
                    {todayStats.completedQuizzesToday}/{DAILY_GOAL.targetQuizzes} quizzes
                  </Text>
                </View>
              </View>
              <Badge label={`${dailyGoalPercent}%`} variant="accent" />
            </View>

            <ProgressBar progress={dailyGoalProgress} color={theme.accent} height={8} />

            <View style={styles.goalFooter}>
              <Text style={[styles.goalMeta, { color: theme.textSecondary }]}>
                {todayStats.earnedPointsToday} / {DAILY_GOAL.targetPointsToday} pts earned today
              </Text>
              <Text style={[styles.goalHighlight, { color: theme.accent }]}>
                {remainingPoints === 0 ? 'Goal complete!' : `${remainingPoints} pts left`}
              </Text>
            </View>
          </SurfaceCard>

          {/* 4. Daily Challenge */}
          <View
            style={[
              styles.heroCard,
              getElevation('hero', isDark),
              {
                backgroundColor: theme.heroSurface,
                borderColor: theme.heroBorder,
                padding: isTablet ? Spacing.fourHalf : Spacing.four,
              },
            ]}>
            <View style={[styles.heroOrb, { backgroundColor: theme.heroGlow }]} />
            <View style={styles.heroTopRow}>
              <Badge
                label={dailyDone ? 'COMPLETED TODAY' : 'DAILY CHALLENGE'}
                variant="hero"
              />
              <Badge
                label={dailyDone ? 'Reward Claimed' : formatXp(DAILY_CULTURAL_CHALLENGE.xpReward)}
                variant="hero"
              />
            </View>
            <View style={styles.heroTextBlock}>
              <Text style={[styles.heroTitle, { color: theme.heroText }]}>
                {DAILY_CULTURAL_CHALLENGE.title}
              </Text>
              <Text style={[styles.heroDescription, { color: theme.heroTextMuted }]}>
                {DAILY_CULTURAL_CHALLENGE.questionCount} questions • Timed{' '}
                {formatDurationSeconds(DAILY_CULTURAL_CHALLENGE.timeLimitSeconds)} •{' '}
                {DAILY_CULTURAL_CHALLENGE.difficulty}
              </Text>
            </View>
            <Button
              label={dailyDone ? 'Replay Challenge' : 'Start Timed Challenge'}
              variant="hero"
              icon={{ ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }}
              onPress={() =>
                router.push({
                  pathname: '/quiz/session',
                  params: {
                    categoryId: DAILY_CULTURAL_CHALLENGE.categoryId,
                    topicId: DAILY_CULTURAL_CHALLENGE.topicId,
                    difficulty: DAILY_CULTURAL_CHALLENGE.difficulty,
                    questionCount: String(DAILY_CULTURAL_CHALLENGE.questionCount),
                    title: DAILY_CULTURAL_CHALLENGE.title,
                    challengeId: DAILY_CULTURAL_CHALLENGE.id,
                    timeLimitSeconds: String(DAILY_CULTURAL_CHALLENGE.timeLimitSeconds),
                    rewardXp: String(DAILY_CULTURAL_CHALLENGE.xpReward),
                  },
                })
              }
              fullWidth
            />
          </View>

          {/* 5. Continue Learning */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Continue Learning"
              subtitle="Pick up where you left off"
              actionLabel="All tracks"
              onActionPress={() => router.push('/learn')}
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalRow}>
              {continueLearningTopics.map((topic) => {
                const cat = categories.find((c) => c.id === topic.categoryId);
                const catTopics = learningService.getTopicsByCategory(topic.categoryId);
                const doneInCat = catTopics.filter((t) =>
                  completedTopicIds.includes(t.id),
                ).length;
                const ratio = clampProgress(doneInCat, catTopics.length);
                const tint = cat?.tint ?? theme.primary;

                return (
                  <Pressable
                    key={topic.id}
                    onPress={() => {
                      recordRecentlyViewed(topic.id);
                      router.push({
                        pathname: '/learn/topic/[topicId]',
                        params: { topicId: topic.id },
                      });
                    }}
                    style={({ pressed }) => [styles.continueWrap, pressed && styles.pressed]}>
                    <SurfaceCard style={styles.continueCard}>
                      <View style={styles.continueTop}>
                        <View
                          style={[
                            styles.continueIcon,
                            { backgroundColor: `${tint}20` },
                          ]}>
                          <SymbolView
                            name={
                              cat?.icon ?? {
                                ios: 'book.fill',
                                android: 'auto_stories',
                                web: 'auto_stories',
                              }
                            }
                            size={20}
                            tintColor={tint}
                          />
                        </View>
                        <Badge
                          label={
                            completedTopicIds.includes(topic.id)
                              ? 'Done'
                              : `${Math.round(ratio * 100)}%`
                          }
                          variant={completedTopicIds.includes(topic.id) ? 'accent' : 'neutral'}
                        />
                      </View>
                      <Text style={[styles.continueCategory, { color: theme.textMuted }]}>
                        {cat?.name ?? 'Culture'}
                      </Text>
                      <Text
                        style={[styles.continueTitle, { color: theme.text }]}
                        numberOfLines={2}>
                        {topic.title}
                      </Text>
                      <ProgressBar progress={ratio} color={tint} height={6} />
                      <View style={styles.continueFooter}>
                        <Text style={[styles.continueMeta, { color: theme.textMuted }]}>
                          {doneInCat}/{catTopics.length} topics
                        </Text>
                        <Text style={[styles.resumeText, { color: theme.primary }]}>
                          Resume →
                        </Text>
                      </View>
                    </SurfaceCard>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* 6. Popular Topics */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Popular Topics"
              subtitle="Trending across QUIZORA"
              actionLabel="Explore"
              onActionPress={() => router.push('/learn')}
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalRow}>
              {POPULAR_TOPICS.map((topic) => {
                const iconBg = isDark ? topic.tintMutedDark : topic.tintMutedLight;

                return (
                  <Pressable
                    key={topic.id}
                    onPress={() =>
                      router.push({
                        pathname: '/learn/[categoryId]',
                        params: { categoryId: topic.categoryId },
                      })
                    }
                    style={({ pressed }) => pressed && styles.pressed}>
                    <SurfaceCard style={styles.topicChipCard}>
                      <View style={[styles.topicChipIcon, { backgroundColor: iconBg }]}>
                        <SymbolView name={topic.icon} size={18} tintColor={topic.tint} />
                      </View>
                      <View style={styles.topicChipText}>
                        <Text style={[styles.topicChipTitle, { color: theme.text }]}>
                          {topic.label}
                        </Text>
                        <Text style={[styles.topicChipSub, { color: theme.textMuted }]}>
                          {topic.quizCount} quizzes
                        </Text>
                      </View>
                    </SurfaceCard>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* 7. Quiz Categories */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Quiz Categories"
              subtitle="Choose a subject to practice"
              actionLabel="See all"
              onActionPress={() => router.push('/quiz')}
            />

            <View style={[styles.categoryGrid, { gap: categoryGap }]}>
              {categories.map((category) => {
                const ratio = clampProgress(category.completedQuizzes, category.totalQuizzes);
                const iconBg = isDark ? category.tintMutedDark : category.tintMutedLight;

                return (
                  <Pressable
                    key={category.id}
                    style={({ pressed }) => [
                      styles.categoryCell,
                      { width: categoryItemBasis },
                      pressed && styles.pressed,
                    ]}
                    onPress={() =>
                      router.push({
                        pathname: '/learn/[categoryId]',
                        params: { categoryId: category.id },
                      })
                    }>
                    <SurfaceCard style={styles.categoryCard}>
                      <View style={[styles.categoryIcon, { backgroundColor: iconBg }]}>
                        <SymbolView name={category.icon} size={20} tintColor={category.tint} />
                      </View>
                      <Text style={[styles.categoryName, { color: theme.text }]} numberOfLines={2}>
                        {category.name}
                      </Text>
                      <View style={styles.categoryProgressRow}>
                        <View style={styles.progressFlex}>
                          <ProgressBar progress={ratio} color={category.tint} height={6} />
                        </View>
                        <Text style={[styles.categoryMeta, { color: theme.textMuted }]}>
                          {category.completedQuizzes}/{category.totalQuizzes}
                        </Text>
                      </View>
                    </SurfaceCard>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* 8. Learning Progress Summary */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Learning Progress"
              subtitle="Your weekly momentum at a glance"
              actionLabel="View report"
              onActionPress={() => router.push('/progress')}
            />

            <Pressable
              onPress={() => router.push('/progress')}
              style={({ pressed }) => pressed && styles.pressed}>
              <SurfaceCard style={styles.progressCard}>
                <View style={styles.progressTop}>
                  <View style={styles.progressInfo}>
                    <Text style={[styles.progressPercent, { color: theme.text }]}>
                      {overallPercent}% Complete
                    </Text>
                    <Text style={[styles.progressSubtitle, { color: theme.textMuted }]}>
                      {totalCompleted} of {totalQuizzes} quizzes finished across {categories.length}{' '}
                      categories
                    </Text>
                  </View>
                  <View style={[styles.progressBadgeIcon, { backgroundColor: theme.infoMuted }]}>
                    <SymbolView
                      name={{ ios: 'chart.line.uptrend.xyaxis', android: 'trending_up', web: 'trending_up' }}
                      size={20}
                      tintColor={theme.info}
                    />
                  </View>
                </View>

                <ProgressBar progress={overallProgress} color={theme.primary} height={8} />

                <View style={styles.miniBarsRow}>
                  {weeklyActivity.map((entry) => {
                    const heightPercent =
                      entry.xp > 0 ? Math.max(12, Math.round((entry.xp / maxWeeklyXp) * 100)) : 6;
                    const isPeak = entry.xp > 0 && entry.xp === maxWeeklyXp;
                    const isActive = entry.xp > 0;
                    return (
                      <View key={entry.dateKey} style={styles.miniBarCol}>
                        <View
                          style={[
                            styles.miniBarTrack,
                            { backgroundColor: theme.backgroundElement },
                          ]}>
                          <View
                            style={[
                              styles.miniBarFill,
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
                        <Text style={[styles.miniBarDay, { color: theme.textMuted }]}>
                          {entry.dayLabel.charAt(0)}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </SurfaceCard>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <QuizPreviewModal
        quiz={previewQuiz}
        onClose={closePreview}
        onStart={(quiz) =>
          router.push({
            pathname: '/quiz/session',
            params: {
              categoryId: quiz.categoryId,
              topicId: 'all',
              difficulty: quiz.difficulty,
              questionCount: String(quiz.questionCount),
              title: quiz.title,
            },
          })
        }
      />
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.twoHalf,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...Typography.caption,
    color: '#FFFFFF',
    fontWeight: '800',
  },
  greetingBlock: {
    gap: Spacing.oneHalf,
  },
  overline: {
    ...Typography.overline,
  },
  displayTitle: {
    ...Typography.display,
  },
  subtitle: {
    ...Typography.body,
    maxWidth: 480,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.twoHalf,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.oneHalf,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.half,
  },
  statValue: {
    ...Typography.heading,
    fontSize: 18,
  },
  statLabel: {
    ...Typography.caption,
    fontSize: 11.5,
  },
  goalCard: {
    gap: Spacing.three,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  goalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.twoHalf,
    flex: 1,
  },
  goalIcon: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalTextBlock: {
    flex: 1,
    gap: 2,
  },
  goalTitle: {
    ...Typography.title,
  },
  goalSubtitle: {
    ...Typography.caption,
  },
  goalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  goalMeta: {
    ...Typography.caption,
  },
  goalHighlight: {
    ...Typography.caption,
    fontWeight: '700',
  },
  heroCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    gap: Spacing.threeHalf,
    overflow: 'hidden',
    position: 'relative',
  },
  heroOrb: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: Radius.pill,
    top: -70,
    right: -50,
    opacity: 0.45,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  heroTextBlock: {
    gap: Spacing.oneHalf,
  },
  heroTitle: {
    ...Typography.heading,
    fontSize: 23,
    lineHeight: 30,
  },
  heroDescription: {
    ...Typography.body,
  },
  sectionBlock: {
    gap: Spacing.three,
  },
  horizontalRow: {
    gap: Spacing.twoHalf,
    paddingRight: Spacing.two,
  },
  continueWrap: {
    width: 268,
  },
  continueCard: {
    gap: Spacing.two,
    padding: Spacing.threeHalf,
  },
  continueTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  continueIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueCategory: {
    ...Typography.overline,
    marginTop: Spacing.half,
  },
  continueTitle: {
    ...Typography.title,
    minHeight: 44,
  },
  continueFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  continueMeta: {
    ...Typography.caption,
  },
  resumeText: {
    ...Typography.caption,
    fontWeight: '700',
  },
  topicChipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.twoHalf,
    paddingVertical: Spacing.twoHalf,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.lg,
  },
  topicChipIcon: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topicChipText: {
    gap: 1,
  },
  topicChipTitle: {
    ...Typography.bodyMedium,
  },
  topicChipSub: {
    ...Typography.caption,
    fontSize: 11.5,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  categoryCell: {
    flexGrow: 1,
    minWidth: 146,
  },
  categoryCard: {
    gap: Spacing.twoHalf,
    padding: Spacing.three,
  },
  categoryIcon: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryName: {
    ...Typography.title,
    fontSize: 15,
    lineHeight: 20,
    minHeight: 40,
  },
  categoryProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  progressFlex: {
    flex: 1,
  },
  categoryMeta: {
    ...Typography.caption,
    fontSize: 12,
  },
  progressCard: {
    gap: Spacing.three,
  },
  progressTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  progressInfo: {
    flex: 1,
    gap: 2,
  },
  progressPercent: {
    ...Typography.heading,
    fontSize: 19,
  },
  progressSubtitle: {
    ...Typography.caption,
  },
  progressBadgeIcon: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniBarsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.two,
    height: 76,
    paddingTop: Spacing.one,
  },
  miniBarCol: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.one,
    height: '100%',
  },
  miniBarTrack: {
    flex: 1,
    width: '62%',
    maxWidth: 22,
    borderRadius: Radius.pill,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  miniBarFill: {
    width: '100%',
    borderRadius: Radius.pill,
  },
  miniBarDay: {
    ...Typography.caption,
    fontSize: 11,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
});
