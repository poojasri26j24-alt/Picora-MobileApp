import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Button, ConfirmDialog, ProgressBar, SurfaceCard } from '@/components';
import { MaxContentWidth, Radius, Spacing, Typography } from '@/constants';
import { useResponsive } from '@/hooks';
import { QuizResultsScreen } from '@/screens/QuizResultsScreen';
import { learningService, quizService, statsService } from '@/services';
import { useAppTheme, useChallengeStore } from '@/stores';
import type { Difficulty } from '@/types';
import {
  clampProgress,
  formatDurationSeconds,
  getDifficultyBadgeVariant,
} from '@/utils';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export type QuizSessionScreenProps = {
  categoryId: string;
  topicId: string;
  difficulty: Difficulty;
  questionCount: number;
  title?: string;
  challengeId?: string;
  timeLimitSeconds?: number;
  rewardXp?: number;
};

export function QuizSessionScreen({
  categoryId,
  topicId,
  difficulty,
  questionCount,
  title,
  challengeId,
  timeLimitSeconds,
  rewardXp,
}: QuizSessionScreenProps) {
  const { colors: theme, isDark } = useAppTheme();
  const { recordChallengeCompletion, awardStandardQuizPoints, recordQuizOutcome } =
    useChallengeStore();
  const { horizontalPadding, sectionGap } = useResponsive();
  const insets = useSafeAreaInsets();

  const [attemptSeed, setAttemptSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timeTakenSeconds, setTimeTakenSeconds] = useState(0);
  const [awardedXp, setAwardedXp] = useState(0);
  const [duplicateRewardBlocked, setDuplicateRewardBlocked] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [confirmExitVisible, setConfirmExitVisible] = useState(false);
  const [confirmSubmitVisible, setConfirmSubmitVisible] = useState(false);

  useEffect(() => {
    setCurrentIndex(0);
    setAnswers({});
    setElapsedSeconds(0);
    setTimeTakenSeconds(0);
    setAwardedXp(0);
    setDuplicateRewardBlocked(false);
    setIsSubmitted(false);
    setConfirmExitVisible(false);
    setConfirmSubmitVisible(false);
  }, [categoryId, topicId, difficulty, questionCount, challengeId]);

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

  useEffect(() => {
    if (isSubmitted) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isSubmitted, attemptSeed]);

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const totalCount = questions.length;
  const progressRatio = clampProgress(currentIndex + 1, totalCount);

  const category = useMemo(
    () => (categoryId !== 'all' ? learningService.getCategoryById(categoryId) : undefined),
    [categoryId],
  );

  const headerTitle = title ?? (category ? `${category.name} Quiz` : 'Cultural Mix Quiz');

  const xpEarned = useMemo(() => {
    let correct = 0;
    for (const q of questions) {
      if (answers[q.id] === q.correctIndex) {
        correct += 1;
      }
    }
    const xpPerCorrect = difficulty === 'Hard' ? 18 : difficulty === 'Moderate' ? 12 : 8;
    return Math.max(20, correct * xpPerCorrect);
  }, [answers, difficulty, questions]);

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion || isSubmitted) return;
    // Prevent multiple submissions for the same question once answered
    if (answers[currentQuestion.id] !== undefined) return;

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
    let correct = 0;
    let incorrect = 0;
    for (const q of questions) {
      const chosen = answers[q.id];
      if (chosen !== undefined) {
        if (chosen === q.correctIndex) {
          correct += 1;
        } else {
          incorrect += 1;
        }
      }
    }
    const finalElapsed = timeLimitSeconds
      ? Math.min(elapsedSeconds, timeLimitSeconds)
      : elapsedSeconds;

    let finalXp = xpEarned;
    let isDuplicate = false;

    if (challengeId) {
      const result = recordChallengeCompletion({
        challengeId,
        score: correct,
        totalQuestions: totalCount,
        timeTakenSeconds: finalElapsed,
        baseXpReward: rewardXp ?? xpEarned,
      });
      finalXp = result.xpAwarded;
      isDuplicate = result.duplicateBlocked;
    } else {
      awardStandardQuizPoints(xpEarned);
    }

    const persistedAnswers = questions
      .filter((q) => answers[q.id] !== undefined)
      .map((q) => ({
        questionId: q.id,
        selectedIndex: answers[q.id],
        correctIndex: q.correctIndex,
        isCorrect: answers[q.id] === q.correctIndex,
      }));

    recordQuizOutcome({
      title: headerTitle,
      categoryId,
      difficulty,
      correct,
      incorrect,
      totalQuestions: totalCount,
      xpEarned: finalXp,
      timeTakenSeconds: finalElapsed,
      isChallenge: Boolean(challengeId),
      answers: persistedAnswers,
    });

    setAwardedXp(finalXp);
    setDuplicateRewardBlocked(isDuplicate);
    setTimeTakenSeconds(finalElapsed);
    setIsSubmitted(true);
    statsService
      .recordQuizAttempt({
        quizId: challengeId ?? `session-${categoryId}-${topicId}-${difficulty}`,
        score: correct,
        totalQuestions: totalCount,
        xpEarned: finalXp,
      })
      .catch(() => undefined);
  }, [
    answers,
    awardStandardQuizPoints,
    categoryId,
    challengeId,
    difficulty,
    elapsedSeconds,
    headerTitle,
    questions,
    recordChallengeCompletion,
    recordQuizOutcome,
    rewardXp,
    timeLimitSeconds,
    topicId,
    totalCount,
    xpEarned,
  ]);

  // Auto-submit timed quizzes when countdown reaches 0
  useEffect(() => {
    if (!timeLimitSeconds || isSubmitted) return;
    if (elapsedSeconds >= timeLimitSeconds) {
      handleFinishQuiz();
    }
  }, [elapsedSeconds, handleFinishQuiz, isSubmitted, timeLimitSeconds]);

  const handleRetry = () => {
    setAnswers({});
    setCurrentIndex(0);
    setElapsedSeconds(0);
    setTimeTakenSeconds(0);
    setAwardedXp(0);
    setDuplicateRewardBlocked(false);
    setIsSubmitted(false);
    setConfirmExitVisible(false);
    setConfirmSubmitVisible(false);
    setAttemptSeed((seed) => seed + 1);
  };

  const exitSession = () => {
    setConfirmExitVisible(false);
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/quiz');
    }
  };

  const handleRequestExit = () => {
    if (answeredCount > 0 && !isSubmitted) {
      setConfirmExitVisible(true);
      return;
    }
    exitSession();
  };

  const handleRequestFinish = () => {
    if (answeredCount < totalCount) {
      setConfirmSubmitVisible(true);
      return;
    }
    handleFinishQuiz();
  };

  const bottomPadding =
    (Platform.OS === 'web' ? Spacing.six : Math.max(insets.bottom, Spacing.three)) + Spacing.four;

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

  if (isSubmitted) {
    return (
      <QuizResultsScreen
        title={headerTitle}
        difficulty={difficulty}
        questions={questions}
        answers={answers}
        timeTakenSeconds={timeTakenSeconds}
        xpEarned={awardedXp}
        duplicateRewardBlocked={duplicateRewardBlocked}
        onRetry={handleRetry}
      />
    );
  }

  const isTimed = typeof timeLimitSeconds === 'number' && timeLimitSeconds > 0;
  const remainingSeconds = isTimed ? Math.max(0, timeLimitSeconds - elapsedSeconds) : elapsedSeconds;
  const isLowTime = isTimed && remainingSeconds <= 30;

  const chosenOption = answers[currentQuestion.id];
  const isQuestionAnswered = chosenOption !== undefined;
  const isQuestionCorrect = isQuestionAnswered && chosenOption === currentQuestion.correctIndex;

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
              onPress={handleRequestExit}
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
              <View
                style={[
                  styles.timerPill,
                  {
                    backgroundColor: isLowTime ? theme.dangerMuted : theme.card,
                    borderColor: isLowTime ? theme.danger : theme.cardBorder,
                  },
                ]}>
                <SymbolView
                  name={{ ios: 'clock', android: 'timer', web: 'timer' }}
                  size={14}
                  tintColor={isLowTime ? theme.danger : theme.primary}
                />
                <Text
                  style={[
                    styles.timerText,
                    { color: isLowTime ? theme.danger : theme.text },
                  ]}>
                  {formatDurationSeconds(remainingSeconds)}
                </Text>
              </View>
              <Badge label={`${answeredCount}/${totalCount}`} variant="primary" />
              {answeredCount > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Submit quiz"
                  onPress={handleRequestFinish}
                  style={({ pressed }) => [
                    styles.submitPill,
                    { backgroundColor: theme.accent },
                    pressed && styles.pressed,
                  ]}>
                  <Text style={styles.submitPillText}>Finish</Text>
                </Pressable>
              ) : null}
            </View>
          </View>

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
              const chosen = answers[q.id];
              const isAnswered = chosen !== undefined;
              const wasCorrect = isAnswered && chosen === q.correctIndex;

              const pillBg = isCurrent
                ? theme.primary
                : isAnswered
                  ? wasCorrect
                    ? theme.accentMuted
                    : theme.dangerMuted
                  : theme.card;
              const pillBorder = isCurrent
                ? theme.primary
                : isAnswered
                  ? wasCorrect
                    ? theme.accent
                    : theme.danger
                  : theme.cardBorder;
              const pillTextColor = isCurrent
                ? '#FFFFFF'
                : isAnswered
                  ? wasCorrect
                    ? theme.accent
                    : theme.danger
                  : theme.textSecondary;

              return (
                <Pressable
                  key={q.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Go to question ${idx + 1}`}
                  onPress={() => setCurrentIndex(idx)}
                  style={[
                    styles.navPill,
                    { backgroundColor: pillBg, borderColor: pillBorder },
                  ]}>
                  <Text style={[styles.navPillText, { color: pillTextColor }]}>{idx + 1}</Text>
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
              {isQuestionAnswered ? (
                <Badge
                  label={isQuestionCorrect ? 'Answered Correctly' : 'Locked'}
                  variant={isQuestionCorrect ? 'accent' : 'danger'}
                />
              ) : null}
            </View>

            <Text style={[styles.questionText, { color: theme.text }]}>
              {currentQuestion.question}
            </Text>

            {/* 4 Multiple-Choice Options */}
            <View style={styles.optionsList}>
              {currentQuestion.options.map((optionText, optionIndex) => {
                const isSelected = chosenOption === optionIndex;
                const isCorrectOption = optionIndex === currentQuestion.correctIndex;

                let optionBg: string = theme.backgroundElement;
                let optionBorder: string = theme.cardBorder;
                let badgeBg: string = theme.card;
                let badgeBorder: string = theme.cardBorder;
                let badgeTextColor: string = theme.textSecondary;
                let textColor: string = theme.textSecondary;

                if (isQuestionAnswered) {
                  if (isCorrectOption) {
                    optionBg = theme.accentMuted;
                    optionBorder = theme.accent;
                    badgeBg = theme.accent;
                    badgeBorder = theme.accent;
                    badgeTextColor = '#FFFFFF';
                    textColor = theme.text;
                  } else if (isSelected) {
                    optionBg = theme.dangerMuted;
                    optionBorder = theme.danger;
                    badgeBg = theme.danger;
                    badgeBorder = theme.danger;
                    badgeTextColor = '#FFFFFF';
                    textColor = theme.text;
                  }
                }

                return (
                  <Pressable
                    key={optionIndex}
                    disabled={isQuestionAnswered}
                    accessibilityRole="radio"
                    accessibilityState={{
                      checked: isSelected,
                      disabled: isQuestionAnswered,
                    }}
                    onPress={() => handleSelectOption(optionIndex)}
                    style={({ pressed }) => [
                      styles.optionButton,
                      {
                        backgroundColor: optionBg,
                        borderColor: optionBorder,
                      },
                      pressed && !isQuestionAnswered && styles.pressed,
                    ]}>
                    <View
                      style={[
                        styles.optionBadge,
                        { backgroundColor: badgeBg, borderColor: badgeBorder },
                      ]}>
                      <Text style={[styles.optionLetter, { color: badgeTextColor }]}>
                        {OPTION_LETTERS[optionIndex]}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.optionText,
                        {
                          color: textColor,
                          fontWeight:
                            isQuestionAnswered && (isCorrectOption || isSelected) ? '600' : '400',
                        },
                      ]}>
                      {optionText}
                    </Text>
                    {isQuestionAnswered && isCorrectOption ? (
                      <SymbolView
                        name={{
                          ios: 'checkmark.circle.fill',
                          android: 'check_circle',
                          web: 'check_circle',
                        }}
                        size={20}
                        tintColor={theme.accent}
                      />
                    ) : null}
                    {isQuestionAnswered && isSelected && !isCorrectOption ? (
                      <SymbolView
                        name={{ ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' }}
                        size={20}
                        tintColor={theme.danger}
                      />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>

            {/* Instant Feedback & Explanation */}
            {isQuestionAnswered ? (
              <View
                style={[
                  styles.feedbackCard,
                  {
                    backgroundColor: isQuestionCorrect
                      ? isDark
                        ? theme.accentMuted
                        : '#ECFDF5'
                      : isDark
                        ? theme.dangerMuted
                        : '#FEF2F2',
                    borderColor: isQuestionCorrect ? theme.accent : theme.danger,
                  },
                ]}>
                <View style={styles.feedbackHeader}>
                  <SymbolView
                    name={
                      isQuestionCorrect
                        ? {
                            ios: 'checkmark.circle.fill',
                            android: 'check_circle',
                            web: 'check_circle',
                          }
                        : { ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' }
                    }
                    size={20}
                    tintColor={isQuestionCorrect ? theme.accent : theme.danger}
                  />
                  <Text
                    style={[
                      styles.feedbackTitle,
                      { color: isQuestionCorrect ? theme.accent : theme.danger },
                    ]}>
                    {isQuestionCorrect ? 'Correct!' : 'Incorrect'}
                  </Text>
                </View>
                <Text style={[styles.feedbackExplanation, { color: theme.text }]}>
                  {currentQuestion.explanation}
                </Text>
              </View>
            ) : null}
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
                label="Submit Quiz"
                variant="primary"
                icon={{
                  ios: 'checkmark.circle.fill',
                  android: 'check_circle',
                  web: 'check_circle',
                }}
                onPress={handleRequestFinish}
                style={styles.navBtn}
              />
            )}
          </View>
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={confirmExitVisible}
        title="Exit Quiz?"
        message={`You have answered ${answeredCount} of ${totalCount} questions. Your current attempt will not be saved if you leave now.`}
        confirmLabel="Exit Quiz"
        destructive
        onCancel={() => setConfirmExitVisible(false)}
        onConfirm={exitSession}
      />

      <ConfirmDialog
        visible={confirmSubmitVisible}
        title="Submit Quiz Now?"
        message={`You still have ${totalCount - answeredCount} unanswered ${totalCount - answeredCount === 1 ? 'question' : 'questions'}. Do you want to submit and view your results?`}
        confirmLabel="Submit Quiz"
        destructive={false}
        onCancel={() => setConfirmSubmitVisible(false)}
        onConfirm={() => {
          setConfirmSubmitVisible(false);
          handleFinishQuiz();
        }}
      />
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
  submitPill: {
    paddingHorizontal: Spacing.twoHalf,
    paddingVertical: Spacing.oneHalf,
    borderRadius: Radius.pill,
    minHeight: 34,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitPillText: {
    ...Typography.caption,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.twoHalf,
    paddingVertical: Spacing.one,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  timerText: {
    ...Typography.caption,
    fontWeight: '700',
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
  feedbackCard: {
    borderRadius: Radius.md,
    borderWidth: 1.5,
    padding: Spacing.three,
    gap: Spacing.oneHalf,
  },
  feedbackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.oneHalf,
  },
  feedbackTitle: {
    ...Typography.title,
    fontWeight: '700',
  },
  feedbackExplanation: {
    ...Typography.body,
    fontSize: 14,
    lineHeight: 21,
  },
  footerControls: {
    flexDirection: 'row',
    gap: Spacing.twoHalf,
  },
  navBtn: {
    flex: 1,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
});
