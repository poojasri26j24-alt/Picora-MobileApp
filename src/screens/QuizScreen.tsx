import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Badge,
  Button,
  QuizPreviewModal,
  SectionHeader,
  SurfaceCard,
} from '@/components';
import {
  BottomTabInset,
  getElevation,
  MaxContentWidth,
  Radius,
  Spacing,
  Typography,
} from '@/constants';
import { DAILY_CULTURAL_CHALLENGE, TOPIC_CHALLENGES } from '@/data';
import { useQuizzes, useResponsive } from '@/hooks';
import { learningService, quizService } from '@/services';
import { useAppTheme, useChallengeStore } from '@/stores';
import type { CulturalChallenge, Difficulty, QuizQuestionCount } from '@/types';
import {
  formatDurationSeconds,
  formatMinutes,
  formatXp,
  getDifficultyBadgeVariant,
} from '@/utils';

const DIFFICULTY_LEVELS: Difficulty[] = ['Easy', 'Moderate', 'Hard'];
const DIFFICULTY_FILTERS: ('All' | Difficulty)[] = ['All', 'Easy', 'Moderate', 'Hard'];

export function QuizScreen() {
  const { colors: theme, isDark } = useAppTheme();
  const { isChallengeCompleted, getCompletedChallenge } = useChallengeStore();
  const { horizontalPadding, sectionGap } = useResponsive();
  const insets = useSafeAreaInsets();
  const {
    categories,
    filteredQuizzes,
    selectedDifficulty,
    previewQuiz,
    setDifficulty,
    openPreview,
    closePreview,
  } = useQuizzes();

  const launchChallenge = (challenge: CulturalChallenge) => {
    router.push({
      pathname: '/quiz/session',
      params: {
        categoryId: challenge.categoryId,
        topicId: challenge.topicId,
        difficulty: challenge.difficulty,
        questionCount: String(challenge.questionCount),
        title: challenge.title,
        challengeId: challenge.id,
        timeLimitSeconds: String(challenge.timeLimitSeconds),
        rewardXp: String(challenge.xpReward),
      },
    });
  };

  const dailyDone = isChallengeCompleted(DAILY_CULTURAL_CHALLENGE.id);
  const dailyRecord = getCompletedChallenge(DAILY_CULTURAL_CHALLENGE.id);

  // Quiz Builder state
  const [builderCategoryId, setBuilderCategoryId] = useState<string>('all');
  const [builderTopicId, setBuilderTopicId] = useState<string>('all');
  const [builderDifficulty, setBuilderDifficulty] = useState<Difficulty>('Moderate');
  const [preferredCount, setPreferredCount] = useState<QuizQuestionCount>(10);

  const availableTopics = useMemo(() => {
    if (builderCategoryId === 'all') {
      return learningService.getAllTopics();
    }
    return learningService.getTopicsByCategory(builderCategoryId);
  }, [builderCategoryId]);

  const maxAvailableQuestions = useMemo(
    () =>
      quizService.getAvailableQuestionCount(
        builderCategoryId,
        builderTopicId,
        builderDifficulty,
      ),
    [builderCategoryId, builderTopicId, builderDifficulty],
  );

  const countOptions = useMemo(
    () =>
      quizService.getQuestionCountOptions(
        builderCategoryId,
        builderTopicId,
        builderDifficulty,
      ),
    [builderCategoryId, builderTopicId, builderDifficulty],
  );

  const activeQuestionCount = useMemo(
    () =>
      quizService.resolveValidQuestionCount(
        preferredCount,
        builderCategoryId,
        builderTopicId,
        builderDifficulty,
      ),
    [preferredCount, builderCategoryId, builderTopicId, builderDifficulty],
  );

  const configuredQuiz = useMemo(
    () =>
      quizService.buildConfiguredQuiz({
        categoryId: builderCategoryId,
        topicId: builderTopicId,
        difficulty: builderDifficulty,
        questionCount: activeQuestionCount,
      }),
    [builderCategoryId, builderTopicId, builderDifficulty, activeQuestionCount],
  );

  const handleSelectCategory = (categoryId: string) => {
    setBuilderCategoryId(categoryId);
    setBuilderTopicId('all');
  };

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
            <Text style={[styles.overline, { color: theme.primary }]}>CHALLENGE HUB</Text>
            <Text style={[styles.title, { color: theme.text }]}>Quiz Categories</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Choose your category, topic, difficulty level, and question count based on live
              availability.
            </Text>
          </View>

          {/* Interactive Quiz Configurator */}
          <SurfaceCard variant="elevated" style={styles.builderCard}>
            <View style={styles.builderHeader}>
              <View>
                <Text style={[styles.builderTitle, { color: theme.text }]}>
                  Custom Quiz Builder
                </Text>
                <Text style={[styles.builderSubtitle, { color: theme.textMuted }]}>
                  {maxAvailableQuestions} questions available for current selection
                </Text>
              </View>
              <Badge
                label={builderDifficulty}
                variant={getDifficultyBadgeVariant(builderDifficulty)}
              />
            </View>

            {/* 1. Category Selection */}
            <View style={styles.stepBlock}>
              <Text style={[styles.stepLabel, { color: theme.textSecondary }]}>
                1. SELECT CATEGORY
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}>
                <Pressable
                  onPress={() => handleSelectCategory('all')}
                  style={[
                    styles.choiceChip,
                    {
                      backgroundColor:
                        builderCategoryId === 'all' ? theme.primary : theme.backgroundElement,
                      borderColor:
                        builderCategoryId === 'all' ? theme.primary : theme.cardBorder,
                    },
                  ]}>
                  <SymbolView
                    name={{ ios: 'square.grid.2x2.fill', android: 'grid_view', web: 'grid_view' }}
                    size={15}
                    tintColor={builderCategoryId === 'all' ? '#FFFFFF' : theme.textSecondary}
                  />
                  <Text
                    style={[
                      styles.choiceChipText,
                      {
                        color:
                          builderCategoryId === 'all' ? '#FFFFFF' : theme.textSecondary,
                      },
                    ]}>
                    All Categories
                  </Text>
                </Pressable>

                {categories.map((cat) => {
                  const active = builderCategoryId === cat.id;
                  return (
                    <Pressable
                      key={cat.id}
                      onPress={() => handleSelectCategory(cat.id)}
                      style={[
                        styles.choiceChip,
                        {
                          backgroundColor: active ? cat.tint : theme.backgroundElement,
                          borderColor: active ? cat.tint : theme.cardBorder,
                        },
                      ]}>
                      <SymbolView
                        name={cat.icon}
                        size={15}
                        tintColor={active ? '#FFFFFF' : cat.tint}
                      />
                      <Text
                        style={[
                          styles.choiceChipText,
                          { color: active ? '#FFFFFF' : theme.textSecondary },
                        ]}>
                        {cat.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* 2. Topic Selection */}
            <View style={styles.stepBlock}>
              <Text style={[styles.stepLabel, { color: theme.textSecondary }]}>
                2. SELECT TOPIC ({availableTopics.length})
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}>
                <Pressable
                  onPress={() => setBuilderTopicId('all')}
                  style={[
                    styles.choiceChip,
                    {
                      backgroundColor:
                        builderTopicId === 'all' ? theme.primary : theme.backgroundElement,
                      borderColor:
                        builderTopicId === 'all' ? theme.primary : theme.cardBorder,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.choiceChipText,
                      {
                        color: builderTopicId === 'all' ? '#FFFFFF' : theme.textSecondary,
                      },
                    ]}>
                    All Topics
                  </Text>
                </Pressable>

                {availableTopics.map((topic) => {
                  const active = builderTopicId === topic.id;
                  const topicPool = quizService.getAvailableQuestionCount(
                    topic.categoryId,
                    topic.id,
                    builderDifficulty,
                  );

                  return (
                    <Pressable
                      key={topic.id}
                      onPress={() => setBuilderTopicId(topic.id)}
                      style={[
                        styles.choiceChip,
                        {
                          backgroundColor: active ? theme.primary : theme.backgroundElement,
                          borderColor: active ? theme.primary : theme.cardBorder,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.choiceChipText,
                          { color: active ? '#FFFFFF' : theme.textSecondary },
                        ]}
                        numberOfLines={1}>
                        {topic.title} ({topicPool})
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* 3. Difficulty Level */}
            <View style={styles.stepBlock}>
              <Text style={[styles.stepLabel, { color: theme.textSecondary }]}>
                3. DIFFICULTY LEVEL
              </Text>
              <View
                style={[
                  styles.segmentTrack,
                  { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder },
                ]}>
                {DIFFICULTY_LEVELS.map((level) => {
                  const active = builderDifficulty === level;
                  return (
                    <Pressable
                      key={level}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      onPress={() => setBuilderDifficulty(level)}
                      style={({ pressed }) => [
                        styles.segmentItem,
                        active && {
                          backgroundColor: theme.card,
                          borderColor: theme.cardBorder,
                          borderWidth: 1,
                        },
                        pressed && styles.pressed,
                      ]}>
                      <Text
                        style={[
                          styles.segmentText,
                          { color: active ? theme.primary : theme.textSecondary },
                        ]}>
                        {level}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* 4. Question Count (10 / 20 / 30 based on Availability) */}
            <View style={styles.stepBlock}>
              <Text style={[styles.stepLabel, { color: theme.textSecondary }]}>
                4. NUMBER OF QUESTIONS
              </Text>
              <View style={styles.countGrid}>
                {countOptions.map((option) => {
                  const selected = activeQuestionCount === option.count;
                  const disabled = !option.available;

                  return (
                    <Pressable
                      key={option.count}
                      disabled={disabled}
                      accessibilityRole="button"
                      accessibilityState={{ selected, disabled }}
                      onPress={() => setPreferredCount(option.count)}
                      style={({ pressed }) => [
                        styles.countCard,
                        {
                          backgroundColor: selected
                            ? theme.primaryMuted
                            : theme.backgroundElement,
                          borderColor: selected ? theme.primary : theme.cardBorder,
                          opacity: disabled ? 0.45 : 1,
                        },
                        pressed && !disabled && styles.pressed,
                      ]}>
                      <Text
                        style={[
                          styles.countNumber,
                          { color: selected ? theme.primary : theme.text },
                        ]}>
                        {option.count}
                      </Text>
                      <Text
                        style={[
                          styles.countCaption,
                          { color: selected ? theme.primary : theme.textMuted },
                        ]}>
                        {disabled ? 'Unavailable' : 'Questions'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              {maxAvailableQuestions < 30 ? (
                <Text style={[styles.availabilityNote, { color: theme.textMuted }]}>
                  Only {maxAvailableQuestions} {builderDifficulty.toLowerCase()} questions exist
                  for this selection — select a full category or All Categories for 20–30
                  questions.
                </Text>
              ) : null}
            </View>

            {/* Configured Summary + Launch */}
            <View
              style={[
                styles.summaryBar,
                { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder },
              ]}>
              <View style={styles.summaryMeta}>
                <Text style={[styles.summaryTitle, { color: theme.text }]} numberOfLines={1}>
                  {configuredQuiz.title}
                </Text>
                <Text style={[styles.summarySub, { color: theme.textSecondary }]}>
                  {configuredQuiz.questionCount} Q • {formatMinutes(configuredQuiz.durationMinutes)} •{' '}
                  {formatXp(configuredQuiz.xpReward)}
                </Text>
              </View>
              <Button
                label="Start Quiz"
                variant="primary"
                icon={{ ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }}
                onPress={() => openPreview(configuredQuiz)}
              />
            </View>
          </SurfaceCard>

          {/* Daily Cultural Challenge Hero */}
          <View
            style={[
              styles.heroCard,
              getElevation('hero', isDark),
              { backgroundColor: theme.heroSurface, borderColor: theme.heroBorder },
            ]}>
            <View style={[styles.heroOrb, { backgroundColor: theme.heroGlow }]} />
            <View style={styles.heroTop}>
              <Badge
                label={dailyDone ? 'COMPLETED TODAY' : 'DAILY CULTURAL QUIZ'}
                variant="hero"
              />
              <Badge
                label={dailyDone ? 'Reward Claimed' : formatXp(DAILY_CULTURAL_CHALLENGE.xpReward)}
                variant="hero"
              />
            </View>
            <Text style={[styles.heroTitle, { color: theme.heroText }]}>
              {DAILY_CULTURAL_CHALLENGE.title}
            </Text>
            <Text style={[styles.heroMeta, { color: theme.heroTextMuted }]}>
              {DAILY_CULTURAL_CHALLENGE.questionCount} questions • Timed{' '}
              {formatDurationSeconds(DAILY_CULTURAL_CHALLENGE.timeLimitSeconds)} •{' '}
              {DAILY_CULTURAL_CHALLENGE.difficulty}
              {dailyRecord ? ` • Best: ${dailyRecord.score}/${dailyRecord.totalQuestions}` : ''}
            </Text>
            <Button
              label={dailyDone ? 'Replay for Practice' : 'Start Timed Challenge'}
              variant="hero"
              icon={{ ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }}
              onPress={() => launchChallenge(DAILY_CULTURAL_CHALLENGE)}
              fullWidth
            />
          </View>

          {/* Topic-Based Timed Challenges */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Topic Challenges"
              subtitle="Timed sprints with one-time XP rewards"
            />
            <View style={styles.list}>
              {TOPIC_CHALLENGES.map((challenge) => {
                const completed = isChallengeCompleted(challenge.id);
                const record = getCompletedChallenge(challenge.id);

                return (
                  <Pressable
                    key={challenge.id}
                    onPress={() => launchChallenge(challenge)}
                    style={({ pressed }) => pressed && styles.pressed}>
                    <SurfaceCard style={styles.quizCard}>
                      <View style={styles.quizBody}>
                        <View style={styles.quizTop}>
                          <Badge
                            label={challenge.difficulty}
                            variant={getDifficultyBadgeVariant(challenge.difficulty)}
                          />
                          <Badge
                            label={completed ? 'Completed' : challenge.badgeTitle}
                            variant={completed ? 'accent' : 'primary'}
                          />
                        </View>
                        <Text style={[styles.quizTitle, { color: theme.text }]}>
                          {challenge.title}
                        </Text>
                        <Text
                          style={[styles.quizDescription, { color: theme.textSecondary }]}
                          numberOfLines={2}>
                          {challenge.subtitle}
                        </Text>
                        <View style={styles.quizFooter}>
                          <View style={styles.metaRow}>
                            <SymbolView
                              name={{ ios: 'clock', android: 'timer', web: 'timer' }}
                              size={14}
                              tintColor={theme.textMuted}
                            />
                            <Text style={[styles.metaText, { color: theme.textMuted }]}>
                              {challenge.questionCount} Q •{' '}
                              {formatDurationSeconds(challenge.timeLimitSeconds)}
                              {record ? ` • ${record.accuracyPercent}%` : ''}
                            </Text>
                          </View>
                          <Text
                            style={[
                              styles.xpText,
                              { color: completed ? theme.accent : theme.primary },
                            ]}>
                            {completed ? 'Claimed' : formatXp(challenge.xpReward)}
                          </Text>
                        </View>
                      </View>
                      <View
                        style={[
                          styles.playCircle,
                          {
                            backgroundColor: completed
                              ? theme.accentMuted
                              : theme.primaryMuted,
                          },
                        ]}>
                        <SymbolView
                          name={
                            completed
                              ? {
                                  ios: 'checkmark.circle.fill',
                                  android: 'check_circle',
                                  web: 'check_circle',
                                }
                              : { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }
                          }
                          size={18}
                          tintColor={completed ? theme.accent : theme.primary}
                        />
                      </View>
                    </SurfaceCard>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Featured Quizzes Filter & List */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Featured Quizzes"
              subtitle={`${filteredQuizzes.length} curated sets`}
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}>
              {DIFFICULTY_FILTERS.map((level) => {
                const active = selectedDifficulty === level;
                return (
                  <Pressable
                    key={level}
                    onPress={() => setDifficulty(level)}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: active ? theme.primary : theme.card,
                        borderColor: active ? theme.primary : theme.cardBorder,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.filterChipText,
                        { color: active ? theme.primaryForeground : theme.textSecondary },
                      ]}>
                      {level}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.list}>
              {filteredQuizzes.map((quiz) => (
                <Pressable
                  key={quiz.id}
                  onPress={() => openPreview(quiz)}
                  style={({ pressed }) => pressed && styles.pressed}>
                  <SurfaceCard style={styles.quizCard}>
                    <View style={styles.quizBody}>
                      <View style={styles.quizTop}>
                        <Badge
                          label={quiz.difficulty}
                          variant={getDifficultyBadgeVariant(quiz.difficulty)}
                        />
                        <Text style={[styles.quizCategory, { color: theme.textMuted }]}>
                          {quiz.categoryName}
                        </Text>
                      </View>
                      <Text style={[styles.quizTitle, { color: theme.text }]}>{quiz.title}</Text>
                      <Text
                        style={[styles.quizDescription, { color: theme.textSecondary }]}
                        numberOfLines={2}>
                        {quiz.description}
                      </Text>
                      <View style={styles.quizFooter}>
                        <View style={styles.metaRow}>
                          <SymbolView
                            name={{ ios: 'clock', android: 'timer', web: 'timer' }}
                            size={14}
                            tintColor={theme.textMuted}
                          />
                          <Text style={[styles.metaText, { color: theme.textMuted }]}>
                            {quiz.questionCount} Q • {formatMinutes(quiz.durationMinutes)}
                          </Text>
                        </View>
                        <Text style={[styles.xpText, { color: theme.primary }]}>
                          {formatXp(quiz.xpReward)}
                        </Text>
                      </View>
                    </View>
                    <View style={[styles.playCircle, { backgroundColor: theme.primaryMuted }]}>
                      <SymbolView
                        name={{ ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }}
                        size={18}
                        tintColor={theme.primary}
                      />
                    </View>
                  </SurfaceCard>
                </Pressable>
              ))}
            </View>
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
              topicId: quiz.id.startsWith('custom-') ? builderTopicId : 'all',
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
  builderCard: {
    gap: Spacing.threeHalf,
    padding: Spacing.threeHalf,
  },
  builderHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  builderTitle: {
    ...Typography.heading,
    fontSize: 19,
  },
  builderSubtitle: {
    ...Typography.caption,
    marginTop: 2,
  },
  stepBlock: {
    gap: Spacing.two,
  },
  stepLabel: {
    ...Typography.overline,
    letterSpacing: 0.9,
  },
  chipRow: {
    gap: Spacing.two,
    paddingVertical: 2,
  },
  choiceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.oneHalf,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
    borderWidth: 1,
    maxWidth: 260,
  },
  choiceChipText: {
    ...Typography.caption,
    fontWeight: '700',
    flexShrink: 1,
  },
  segmentTrack: {
    flexDirection: 'row',
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.one,
    gap: Spacing.one,
  },
  segmentItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.two,
    borderRadius: Radius.sm,
    minHeight: 42,
  },
  segmentText: {
    ...Typography.caption,
    fontWeight: '700',
  },
  countGrid: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  countCard: {
    flex: 1,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    paddingVertical: Spacing.twoHalf,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  countNumber: {
    ...Typography.heading,
    fontSize: 20,
  },
  countCaption: {
    ...Typography.caption,
    fontSize: 11.5,
  },
  availabilityNote: {
    ...Typography.caption,
    fontSize: 12,
    lineHeight: 17,
  },
  summaryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.twoHalf,
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.twoHalf,
  },
  summaryMeta: {
    flex: 1,
    gap: 2,
  },
  summaryTitle: {
    ...Typography.bodyMedium,
  },
  summarySub: {
    ...Typography.caption,
  },
  heroCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.four,
    gap: Spacing.three,
    overflow: 'hidden',
    position: 'relative',
  },
  heroOrb: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: Radius.pill,
    top: -70,
    right: -50,
    opacity: 0.42,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroTitle: {
    ...Typography.heading,
    fontSize: 22,
    lineHeight: 28,
  },
  heroMeta: {
    ...Typography.body,
  },
  sectionBlock: {
    gap: Spacing.three,
  },
  filterRow: {
    gap: Spacing.two,
    paddingVertical: Spacing.half,
  },
  filterChip: {
    paddingHorizontal: Spacing.threeHalf,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  filterChipText: {
    ...Typography.caption,
    fontWeight: '700',
  },
  list: {
    gap: Spacing.twoHalf,
  },
  quizCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  quizBody: {
    flex: 1,
    gap: Spacing.oneHalf,
  },
  quizTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  quizCategory: {
    ...Typography.caption,
  },
  quizTitle: {
    ...Typography.title,
  },
  quizDescription: {
    ...Typography.caption,
    lineHeight: 18,
  },
  quizFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.half,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  metaText: {
    ...Typography.caption,
  },
  xpText: {
    ...Typography.caption,
    fontWeight: '700',
  },
  playCircle: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
});
