import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Button, ProgressBar, SurfaceCard } from '@/components';
import { MaxContentWidth, Radius, Spacing, Typography } from '@/constants';
import { useResponsive } from '@/hooks';
import { useAppTheme } from '@/stores';
import type { Difficulty, QuizQuestion } from '@/types';
import { formatDurationSeconds, formatXp, getDifficultyBadgeVariant } from '@/utils';

type ReviewFilter = 'all' | 'incorrect' | 'unanswered';

export type QuizResultsScreenProps = {
  title: string;
  difficulty: Difficulty;
  questions: QuizQuestion[];
  answers: Record<string, number>;
  timeTakenSeconds: number;
  xpEarned: number;
  duplicateRewardBlocked?: boolean;
  onRetry: () => void;
};

export function QuizResultsScreen({
  title,
  difficulty,
  questions,
  answers,
  timeTakenSeconds,
  xpEarned,
  duplicateRewardBlocked = false,
  onRetry,
}: QuizResultsScreenProps) {
  const { colors: theme, isDark } = useAppTheme();
  const { horizontalPadding, sectionGap } = useResponsive();
  const insets = useSafeAreaInsets();

  const [showReview, setShowReview] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');

  const summary = useMemo(() => {
    const total = questions.length;
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;

    for (const q of questions) {
      const chosen = answers[q.id];
      if (chosen === undefined) {
        unanswered += 1;
      } else if (chosen === q.correctIndex) {
        correct += 1;
      } else {
        incorrect += 1;
      }
    }

    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { total, correct, incorrect, unanswered, accuracy };
  }, [answers, questions]);

  const filteredQuestions = useMemo(() => {
    return questions
      .map((question, index) => ({ question, index }))
      .filter(({ question }) => {
        const chosen = answers[question.id];
        if (reviewFilter === 'incorrect') {
          return chosen !== undefined && chosen !== question.correctIndex;
        }
        if (reviewFilter === 'unanswered') {
          return chosen === undefined;
        }
        return true;
      });
  }, [answers, questions, reviewFilter]);

  const bottomPadding =
    (Platform.OS === 'web' ? Spacing.six : Math.max(insets.bottom, Spacing.three)) + Spacing.four;

  const performanceMessage =
    summary.accuracy >= 80
      ? 'Outstanding mastery!'
      : summary.accuracy >= 50
        ? 'Solid effort — keep building momentum!'
        : 'Good practice — review the explanations to level up!';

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
          {/* Top Bar */}
          <View style={styles.topBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to Quiz Hub"
              onPress={() => router.replace('/quiz')}
              style={({ pressed }) => [
                styles.backButton,
                { backgroundColor: theme.card, borderColor: theme.cardBorder },
                pressed && styles.pressed,
              ]}>
              <SymbolView
                name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                size={17}
                tintColor={theme.text}
              />
              <Text style={[styles.backText, { color: theme.text }]}>Quiz Hub</Text>
            </Pressable>
            <Badge label={difficulty} variant={getDifficultyBadgeVariant(difficulty)} />
          </View>

          {/* Hero Score Card */}
          <SurfaceCard variant="elevated" style={styles.heroCard}>
            <View style={[styles.trophyCircle, { backgroundColor: theme.primaryMuted }]}>
              <SymbolView
                name={{ ios: 'trophy.fill', android: 'emoji_events', web: 'emoji_events' }}
                size={34}
                tintColor={theme.primary}
              />
            </View>

            <View style={styles.titleBlock}>
              <Text style={[styles.overline, { color: theme.primary }]}>QUIZ RESULTS</Text>
              <Text style={[styles.resultTitle, { color: theme.text }]}>{title}</Text>
              <Text style={[styles.resultSubtitle, { color: theme.textSecondary }]}>
                {performanceMessage}
              </Text>
            </View>

            {/* Primary Score + Accuracy + Time Taken */}
            <View
              style={[
                styles.primaryMetrics,
                { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder },
              ]}>
              <View style={styles.metricCell}>
                <Text style={[styles.metricValue, { color: theme.text }]}>
                  {summary.correct}/{summary.total}
                </Text>
                <Text style={[styles.metricLabel, { color: theme.textMuted }]}>Score</Text>
              </View>
              <View style={[styles.divider, { backgroundColor: theme.cardBorder }]} />
              <View style={styles.metricCell}>
                <Text style={[styles.metricValue, { color: theme.accent }]}>
                  {summary.accuracy}%
                </Text>
                <Text style={[styles.metricLabel, { color: theme.textMuted }]}>Accuracy</Text>
              </View>
              <View style={[styles.divider, { backgroundColor: theme.cardBorder }]} />
              <View style={styles.metricCell}>
                <Text style={[styles.metricValue, { color: theme.info }]}>
                  {formatDurationSeconds(timeTakenSeconds)}
                </Text>
                <Text style={[styles.metricLabel, { color: theme.textMuted }]}>Time Taken</Text>
              </View>
            </View>

            <View style={styles.progressWrap}>
              <ProgressBar progress={summary.accuracy / 100} color={theme.accent} height={8} />
              <Text
                style={[
                  styles.xpEarnedText,
                  { color: duplicateRewardBlocked ? theme.textMuted : theme.primary },
                ]}>
                {duplicateRewardBlocked
                  ? 'Practice Replay — Challenge reward already claimed'
                  : `${formatXp(xpEarned)} earned this attempt`}
              </Text>
            </View>
          </SurfaceCard>

          {/* 4-Card Question Breakdown */}
          <View style={styles.breakdownGrid}>
            <SurfaceCard style={styles.breakdownCard}>
              <View style={[styles.breakdownIcon, { backgroundColor: theme.primaryMuted }]}>
                <SymbolView
                  name={{ ios: 'list.number', android: 'help', web: 'help' }}
                  size={18}
                  tintColor={theme.primary}
                />
              </View>
              <Text style={[styles.breakdownValue, { color: theme.text }]}>{summary.total}</Text>
              <Text style={[styles.breakdownLabel, { color: theme.textMuted }]}>
                Total Questions
              </Text>
            </SurfaceCard>

            <SurfaceCard style={styles.breakdownCard}>
              <View style={[styles.breakdownIcon, { backgroundColor: theme.accentMuted }]}>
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
              <Text style={[styles.breakdownValue, { color: theme.accent }]}>
                {summary.correct}
              </Text>
              <Text style={[styles.breakdownLabel, { color: theme.textMuted }]}>Correct</Text>
            </SurfaceCard>

            <SurfaceCard style={styles.breakdownCard}>
              <View style={[styles.breakdownIcon, { backgroundColor: theme.dangerMuted }]}>
                <SymbolView
                  name={{ ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' }}
                  size={18}
                  tintColor={theme.danger}
                />
              </View>
              <Text style={[styles.breakdownValue, { color: theme.danger }]}>
                {summary.incorrect}
              </Text>
              <Text style={[styles.breakdownLabel, { color: theme.textMuted }]}>Incorrect</Text>
            </SurfaceCard>

            <SurfaceCard style={styles.breakdownCard}>
              <View style={[styles.breakdownIcon, { backgroundColor: theme.warningMuted }]}>
                <SymbolView
                  name={{
                    ios: 'minus.circle.fill',
                    android: 'remove_circle_outline',
                    web: 'remove_circle_outline',
                  }}
                  size={18}
                  tintColor={theme.warning}
                />
              </View>
              <Text style={[styles.breakdownValue, { color: theme.warning }]}>
                {summary.unanswered}
              </Text>
              <Text style={[styles.breakdownLabel, { color: theme.textMuted }]}>Unanswered</Text>
            </SurfaceCard>
          </View>

          {/* What Would You Like To Do Next? */}
          <SurfaceCard variant="elevated" style={styles.nextStepsCard}>
            <View style={styles.nextStepsHeader}>
              <Text style={[styles.nextStepsTitle, { color: theme.text }]}>
                What would you like to do next?
              </Text>
              <Text style={[styles.nextStepsSubtitle, { color: theme.textSecondary }]}>
                Choose your next step below or review your answers.
              </Text>
            </View>

            <View style={styles.actionsRow}>
              <Button
                label="Retry Quiz"
                variant="primary"
                icon={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }}
                onPress={onRetry}
                style={styles.actionBtn}
              />
              <Button
                label="Explore Quizzes"
                variant="secondary"
                icon={{ ios: 'square.grid.2x2', android: 'grid_view', web: 'grid_view' }}
                onPress={() => router.replace('/quiz')}
                style={styles.actionBtn}
              />
            </View>

            <View style={styles.actionsRow}>
              <Button
                label="View Progress"
                variant="secondary"
                icon={{ ios: 'chart.line.uptrend.xyaxis', android: 'trending_up', web: 'trending_up' }}
                onPress={() => router.replace('/progress')}
                style={styles.actionBtn}
              />
              <Button
                label="Return Home"
                variant="secondary"
                icon={{ ios: 'house.fill', android: 'home', web: 'home' }}
                onPress={() => router.replace('/')}
                style={styles.actionBtn}
              />
            </View>

            <Button
              label={showReview ? 'Hide Answer Review' : 'Review Answers & Explanations'}
              variant="ghost"
              icon={{ ios: 'eye.fill', android: 'visibility', web: 'visibility' }}
              onPress={() => setShowReview((current) => !current)}
              fullWidth
            />
          </SurfaceCard>

          {/* Detailed Answer Review */}
          {showReview ? (
            <View style={styles.reviewSection}>
              <View style={styles.reviewHeader}>
                <Text style={[styles.reviewHeading, { color: theme.text }]}>Answer Review</Text>
                <Text style={[styles.reviewCount, { color: theme.textMuted }]}>
                  {filteredQuestions.length} shown
                </Text>
              </View>

              <View style={styles.filterRow}>
                {(
                  [
                    { key: 'all', label: `All (${summary.total})` },
                    { key: 'incorrect', label: `Incorrect (${summary.incorrect})` },
                    { key: 'unanswered', label: `Unanswered (${summary.unanswered})` },
                  ] as const
                ).map((item) => {
                  const active = reviewFilter === item.key;
                  return (
                    <Pressable
                      key={item.key}
                      onPress={() => setReviewFilter(item.key)}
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
                          { color: active ? '#FFFFFF' : theme.textSecondary },
                        ]}>
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {filteredQuestions.length === 0 ? (
                <SurfaceCard style={styles.emptyReviewCard}>
                  <Text style={[styles.emptyReviewText, { color: theme.textSecondary }]}>
                    No questions in this filter.
                  </Text>
                </SurfaceCard>
              ) : (
                filteredQuestions.map(({ question, index }) => {
                  const chosen = answers[question.id];
                  const isUnanswered = chosen === undefined;
                  const isCorrect = chosen === question.correctIndex;

                  return (
                    <SurfaceCard key={question.id} style={styles.reviewCard}>
                      <View style={styles.reviewTop}>
                        <Badge label={`Question ${index + 1}`} variant="neutral" />
                        <Badge
                          label={
                            isUnanswered ? 'Unanswered' : isCorrect ? 'Correct' : 'Incorrect'
                          }
                          variant={
                            isUnanswered ? 'warning' : isCorrect ? 'accent' : 'danger'
                          }
                        />
                      </View>
                      <Text style={[styles.reviewQuestion, { color: theme.text }]}>
                        {question.question}
                      </Text>
                      <Text
                        style={[
                          styles.reviewAnswer,
                          {
                            color: isUnanswered
                              ? theme.warning
                              : isCorrect
                                ? theme.accent
                                : theme.danger,
                          },
                        ]}>
                        Your answer:{' '}
                        {isUnanswered ? 'Not answered' : question.options[chosen]}
                      </Text>
                      {!isCorrect ? (
                        <Text style={[styles.reviewCorrect, { color: theme.accent }]}>
                          Correct answer: {question.options[question.correctIndex]}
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
                          {question.explanation}
                        </Text>
                      </View>
                    </SurfaceCard>
                  );
                })
              )}
            </View>
          ) : null}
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.oneHalf,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
    borderWidth: 1,
    minHeight: 40,
  },
  backText: {
    ...Typography.bodyMedium,
  },
  heroCard: {
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.four,
  },
  nextStepsCard: {
    gap: Spacing.twoHalf,
    padding: Spacing.threeHalf,
  },
  nextStepsHeader: {
    gap: Spacing.half,
  },
  nextStepsTitle: {
    ...Typography.heading,
  },
  nextStepsSubtitle: {
    ...Typography.caption,
  },
  trophyCircle: {
    width: 68,
    height: 68,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    alignItems: 'center',
    gap: Spacing.one,
  },
  overline: {
    ...Typography.overline,
    letterSpacing: 1,
  },
  resultTitle: {
    ...Typography.heading,
    fontSize: 22,
    textAlign: 'center',
  },
  resultSubtitle: {
    ...Typography.body,
    textAlign: 'center',
  },
  primaryMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingVertical: Spacing.three,
  },
  metricCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  metricValue: {
    ...Typography.heading,
    fontSize: 20,
  },
  metricLabel: {
    ...Typography.caption,
  },
  divider: {
    width: 1,
    height: 30,
  },
  progressWrap: {
    width: '100%',
    gap: Spacing.oneHalf,
    alignItems: 'center',
  },
  xpEarnedText: {
    ...Typography.caption,
    fontWeight: '700',
  },
  breakdownGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  breakdownCard: {
    width: '48.5%',
    flexGrow: 1,
    minWidth: 145,
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.three,
  },
  breakdownIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  breakdownValue: {
    ...Typography.heading,
    fontSize: 22,
  },
  breakdownLabel: {
    ...Typography.caption,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.twoHalf,
  },
  actionBtn: {
    flex: 1,
  },
  reviewSection: {
    gap: Spacing.twoHalf,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reviewHeading: {
    ...Typography.heading,
  },
  reviewCount: {
    ...Typography.caption,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  filterChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.oneHalf,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  filterChipText: {
    ...Typography.caption,
    fontWeight: '700',
  },
  emptyReviewCard: {
    alignItems: 'center',
    paddingVertical: Spacing.four,
  },
  emptyReviewText: {
    ...Typography.body,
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
    opacity: 0.8,
  },
});
