import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Button, ProgressBar, SurfaceCard } from '@/components';
import { BottomTabInset, MaxContentWidth, Radius, Spacing, Typography } from '@/constants';
import { useResponsive } from '@/hooks';
import { learningService, quizService, statsService } from '@/services';
import { useAppTheme } from '@/stores';
import type { Difficulty } from '@/types';
import { clampProgress, formatXp, getDifficultyBadgeVariant } from '@/utils';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export type QuizSessionScreenProps = {
  categoryId: string;
  topicId: string;
  difficulty: Difficulty;
  questionCount: number;
  title?: string;
};

export function QuizSessionScreen({
  categoryId,
  topicId,
  difficulty,
  questionCount,
  title,
}: QuizSessionScreenProps) {
  const { colors: theme, isDark } = useAppTheme();
  const { horizontalPadding, sectionGap } = useResponsive();
  const insets = useSafeAreaInsets();

  const [attemptSeed, setAttemptSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const questions = useMemo(
    () =>
      quizService.generateQuizSessionQuestions(
        categoryId,
        topicId,
        difficulty,
        questionCount,
      ),
    // `attemptSeed` intentionally triggers a fresh Fisher-Yates shuffle on retry
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [categoryId, topicId, difficulty, questionCount, attemptSeed],
  );

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const totalCount = questions.length;
  const progressRatio = clampProgress(currentIndex + 1, totalCount);

  const category = useMemo(
    () => (categoryId !== 'all' ? learningService.getCategoryById(categoryId) : undefined),
    [categoryId],
  );

  const headerTitle = title ?? (category ? `${category.name} Quiz` : 'Cultural Mix Quiz');

  const scoreSummary = useMemo(() => {
    let correct = 0;
    for (const q of questions) {
      if (answers[q.id] === q.correctIndex) {
        correct += 1;
      }
    }
    const accuracy = totalCount > 0 ? Math.round((correct / totalCount) * 100) : 0;
    const xpPerCorrect = difficulty === 'Hard' ? 18 : difficulty === 'Moderate' ? 12 : 8;
    const xpEarned = Math.max(20, correct * xpPerCorrect);
    return { correct, accuracy, xpEarned };
  }, [answers, difficulty, questions, totalCount]);

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion || isSubmitted) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    if (currentIndex < totalCount - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handleFinishQuiz = useCallback(() => {
    setIsSubmitted(true);
    statsService
      .recordQuizAttempt({
        quizId: `session-${categoryId}-${topicId}-${difficulty}`,
        score: scoreSummary.correct,
        totalQuestions: totalCount,
        xpEarned: scoreSummary.xpEarned,
      })
      .catch(() => undefined);
  }, [categoryId, difficulty, scoreSummary.correct, scoreSummary.xpEarned, topicId, totalCount]);

  const handleRetry = () => {
    setAnswers({});
    setCurrentIndex(0);
    setIsSubmitted(false);
    setAttemptSeed((seed) => seed + 1);
  };

  const bottomPadding =
    (Platform.OS === 'web' ? 96 : insets.bottom + BottomTabInset) + Spacing.four;

  if (!currentQuestion) {
    return (
      <View style={[styles.screen, styles.centerState, { backgroundColor: theme.background }]}>
        <SurfaceCard style={styles.emptyCard}>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>No Questions Available</Text>
          <Button label="Back to Quiz Hub" onPress={() => router.replace('/quiz')} fullWidth />
        </SurfaceCard>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, Spacing.three) + Spacing.two,
            paddingBottom: bottomPadding,
            paddingHorizontal: horizontalPadding,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={[styles.inner, { gap: sectionGap }]}>
          {/* Top Navigation Bar */}
          <View style={styles.topBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Exit quiz"
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/quiz'))}
              style={({ pressed }) => [
                styles.exitButton,
                { backgroundColor: theme.card, borderColor: theme.cardBorder },
                pressed && styles.pressed,
              ]}>
              <SymbolView
                name={{ ios: 'xmark', android: 'close', web: 'close' }}
                size={16}
                tintColor={theme.text}
              />
              <Text style={[styles.exitText, { color: theme.text }]}>Exit</Text>
            </Pressable>

            <View style={styles.topBadges}>
              <Badge label={difficulty} variant={getDifficultyBadgeVariant(difficulty)} />
              <Badge label={`${answeredCount}/${totalCount} Answered`} variant="primary" />
            </View>
          </View>

          {!isSubmitted ? (
            <>
              {/* Header & Progress Bar */}
              <View style={styles.progressSection}>
                <View style={styles.progressLabels}>
                  <Text style={[styles.quizHeading, { color: theme.text }]} numberOfLines={1}>
                    {headerTitle}
                  </Text>
                  <Text style={[styles.questionCounter, { color: theme.primary }]}>
                    Question {currentIndex + 1} of {totalCount}
                  </Text>
                </View>
                <ProgressBar progress={progressRatio} color={theme.primary} height={8} />
              </View>

              {/* Question Number Jump Strip */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.navigatorStrip}>
                {questions.map((q, idx) => {
                  const isCurrent = idx === currentIndex;
                  const isAnswered = answers[q.id] !== undefined;

                  return (
                    <Pressable
                      key={q.id}
                      accessibilityRole="button"
                      accessibilityLabel={`Go to question ${idx + 1}`}
                      onPress={() => setCurrentIndex(idx)}
                      style={[
                        styles.navPill,
                        {
                          backgroundColor: isCurrent
                            ? theme.primary
                            : isAnswered
                              ? theme.primaryMuted
                              : theme.card,
                          borderColor: isCurrent
                            ? theme.primary
                            : isAnswered
                              ? theme.primary
                              : theme.cardBorder,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.navPillText,
                          {
                            color: isCurrent
                              ? '#FFFFFF'
                              : isAnswered
                                ? theme.primary
                                : theme.textSecondary,
                          },
                        ]}>
                        {idx + 1}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {/* Question Card */}
              <SurfaceCard variant="elevated" style={styles.questionCard}>
                <View style={styles.questionMeta}>
                  <Badge
                    label={
                      learningService.getCategoryById(currentQuestion.categoryId)?.name ??
                      'Culture'
                    }
                    variant="neutral"
                  />
                  <Badge
                    label={currentQuestion.difficulty}
                    variant={getDifficultyBadgeVariant(currentQuestion.difficulty)}
                  />
                </View>

                <Text style={[styles.questionText, { color: theme.text }]}>
                  {currentQuestion.question}
                </Text>

                {/* 4 Options */}
                <View style={styles.optionsList}>
                  {currentQuestion.options.map((optionText, optionIndex) => {
                    const selected = answers[currentQuestion.id] === optionIndex;

                    return (
                      <Pressable
                        key={optionIndex}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: selected }}
                        onPress={() => handleSelectOption(optionIndex)}
                        style={({ pressed }) => [
                          styles.optionButton,
                          {
                            backgroundColor: selected
                              ? theme.primaryMuted
                              : theme.backgroundElement,
                            borderColor: selected ? theme.primary : theme.cardBorder,
                          },
                          pressed && styles.pressed,
                        ]}>
                        <View
                          style={[
                            styles.optionBadge,
                            {
                              backgroundColor: selected ? theme.primary : theme.card,
                              borderColor: selected ? theme.primary : theme.cardBorder,
                            },
                          ]}>
                          <Text
                            style={[
                              styles.optionLetter,
                              { color: selected ? '#FFFFFF' : theme.textSecondary },
                            ]}>
                            {OPTION_LETTERS[optionIndex]}
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.optionText,
                            {
                              color: selected ? theme.text : theme.textSecondary,
                              fontWeight: selected ? '600' : '400',
                            },
                          ]}>
                          {optionText}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </SurfaceCard>

              {/* Previous / Next Navigation Controls */}
              <View style={styles.footerControls}>
                <Button
                  label="Previous"
                  variant="secondary"
                  disabled={currentIndex === 0}
                  onPress={handlePrevious}
                  style={styles.navBtn}
                />
                {currentIndex < totalCount - 1 ? (
                  <Button
                    label="Next Question"
                    variant="primary"
                    icon={{
                      ios: 'arrow.right',
                      android: 'arrow_forward',
                      web: 'arrow_forward',
                    }}
                    onPress={handleNext}
                    style={styles.navBtn}
                  />
                ) : (
                  <Button
                    label="Finish Quiz"
                    variant="primary"
                    icon={{
                      ios: 'checkmark.circle.fill',
                      android: 'check_circle',
                      web: 'check_circle',
                    }}
                    onPress={handleFinishQuiz}
                    style={styles.navBtn}
                  />
                )}
              </View>
            </>
          ) : (
            /* Results & Answer Review */
            <>
              <SurfaceCard variant="elevated" style={styles.resultCard}>
                <View style={[styles.trophyCircle, { backgroundColor: theme.primaryMuted }]}>
                  <SymbolView
                    name={{ ios: 'trophy.fill', android: 'emoji_events', web: 'emoji_events' }}
                    size={34}
                    tintColor={theme.primary}
                  />
                </View>
                <Text style={[styles.resultTitle, { color: theme.text }]}>Quiz Complete!</Text>
                <Text style={[styles.resultSubtitle, { color: theme.textSecondary }]}>
                  {headerTitle}
                </Text>

                <View
                  style={[
                    styles.scoreGrid,
                    { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder },
                  ]}>
                  <View style={styles.scoreCell}>
                    <Text style={[styles.scoreValue, { color: theme.text }]}>
                      {scoreSummary.correct}/{totalCount}
                    </Text>
                    <Text style={[styles.scoreLabel, { color: theme.textMuted }]}>Score</Text>
                  </View>
                  <View style={[styles.scoreDivider, { backgroundColor: theme.cardBorder }]} />
                  <View style={styles.scoreCell}>
                    <Text style={[styles.scoreValue, { color: theme.accent }]}>
                      {scoreSummary.accuracy}%
                    </Text>
                    <Text style={[styles.scoreLabel, { color: theme.textMuted }]}>Accuracy</Text>
                  </View>
                  <View style={[styles.scoreDivider, { backgroundColor: theme.cardBorder }]} />
                  <View style={styles.scoreCell}>
                    <Text style={[styles.scoreValue, { color: theme.primary }]}>
                      {formatXp(scoreSummary.xpEarned)}
                    </Text>
                    <Text style={[styles.scoreLabel, { color: theme.textMuted }]}>Earned</Text>
                  </View>
                </View>

                <View style={styles.resultActions}>
                  <Button
                    label="Retry (New Shuffle)"
                    variant="primary"
                    icon={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }}
                    onPress={handleRetry}
                    style={styles.navBtn}
                  />
                  <Button
                    label="Quiz Hub"
                    variant="secondary"
                    onPress={() => router.replace('/quiz')}
                    style={styles.navBtn}
                  />
                </View>
              </SurfaceCard>

              {/* Answer Review */}
              <View style={styles.reviewSection}>
                <Text style={[styles.reviewHeading, { color: theme.text }]}>
                  Answer Review
                </Text>
                {questions.map((q, idx) => {
                  const chosen = answers[q.id];
                  const isCorrect = chosen === q.correctIndex;

                  return (
                    <SurfaceCard key={q.id} style={styles.reviewCard}>
                      <View style={styles.reviewTop}>
                        <Badge label={`Q${idx + 1}`} variant="neutral" />
                        <Badge
                          label={isCorrect ? 'Correct' : chosen === undefined ? 'Skipped' : 'Incorrect'}
                          variant={isCorrect ? 'accent' : 'danger'}
                        />
                      </View>
                      <Text style={[styles.reviewQuestion, { color: theme.text }]}>
                        {q.question}
                      </Text>
                      <Text
                        style={[
                          styles.reviewAnswer,
                          { color: isCorrect ? theme.accent : theme.danger },
                        ]}>
                        Your answer: {chosen !== undefined ? q.options[chosen] : 'Not answered'}
                      </Text>
                      {!isCorrect ? (
                        <Text style={[styles.reviewCorrect, { color: theme.accent }]}>
                          Correct answer: {q.options[q.correctIndex]}
                        </Text>
                      ) : null}
                      <View
                        style={[
                          styles.explanationBox,
                          {
                            backgroundColor: isDark
                              ? theme.backgroundElement
                              : theme.primaryMuted,
                          },
                        ]}>
                        <Text style={[styles.explanationText, { color: theme.textSecondary }]}>
                          {q.explanation}
                        </Text>
                      </View>
                    </SurfaceCard>
                  );
                })}
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  centerState: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.four,
  },
  emptyCard: {
    width: '100%',
    maxWidth: 400,
    gap: Spacing.three,
    alignItems: 'center',
  },
  emptyTitle: {
    ...Typography.heading,
  },
  scrollContent: {
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  exitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.oneHalf,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
    borderWidth: 1,
    minHeight: 40,
  },
  exitText: {
    ...Typography.bodyMedium,
  },
  topBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  progressSection: {
    gap: Spacing.two,
  },
  progressLabels: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  quizHeading: {
    ...Typography.title,
    flex: 1,
  },
  questionCounter: {
    ...Typography.caption,
    fontWeight: '700',
  },
  navigatorStrip: {
    gap: Spacing.oneHalf,
    paddingVertical: 2,
  },
  navPill: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navPillText: {
    ...Typography.caption,
    fontWeight: '700',
  },
  questionCard: {
    gap: Spacing.threeHalf,
    padding: Spacing.four,
  },
  questionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
  questionText: {
    ...Typography.heading,
    fontSize: 20,
    lineHeight: 28,
  },
  optionsList: {
    gap: Spacing.twoHalf,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radius.md,
    borderWidth: 1.5,
  },
  optionBadge: {
    width: 32,
    height: 32,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLetter: {
    ...Typography.caption,
    fontWeight: '700',
  },
  optionText: {
    ...Typography.body,
    flex: 1,
    lineHeight: 21,
  },
  footerControls: {
    flexDirection: 'row',
    gap: Spacing.twoHalf,
  },
  navBtn: {
    flex: 1,
  },
  resultCard: {
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.four,
  },
  trophyCircle: {
    width: 68,
    height: 68,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultTitle: {
    ...Typography.display,
    fontSize: 26,
    lineHeight: 32,
  },
  resultSubtitle: {
    ...Typography.body,
    textAlign: 'center',
  },
  scoreGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingVertical: Spacing.three,
  },
  scoreCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  scoreValue: {
    ...Typography.heading,
    fontSize: 20,
  },
  scoreLabel: {
    ...Typography.caption,
  },
  scoreDivider: {
    width: 1,
    height: 30,
  },
  resultActions: {
    flexDirection: 'row',
    gap: Spacing.twoHalf,
    width: '100%',
  },
  reviewSection: {
    gap: Spacing.twoHalf,
  },
  reviewHeading: {
    ...Typography.heading,
  },
  reviewCard: {
    gap: Spacing.two,
    padding: Spacing.threeHalf,
  },
  reviewTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reviewQuestion: {
    ...Typography.title,
  },
  reviewAnswer: {
    ...Typography.caption,
    fontWeight: '700',
  },
  reviewCorrect: {
    ...Typography.caption,
    fontWeight: '700',
  },
  explanationBox: {
    borderRadius: Radius.sm,
    padding: Spacing.twoHalf,
  },
  explanationText: {
    ...Typography.caption,
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
});
