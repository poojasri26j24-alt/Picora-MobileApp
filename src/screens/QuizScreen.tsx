import { SymbolView } from 'expo-symbols';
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
import { useQuizzes, useResponsive } from '@/hooks';
import { useAppTheme } from '@/stores';
import type { Difficulty } from '@/types';
import { formatMinutes, formatXp, getDifficultyBadgeVariant } from '@/utils';

const DIFFICULTY_FILTERS: ('All' | Difficulty)[] = ['All', 'Easy', 'Medium', 'Hard'];

export function QuizScreen() {
  const { colors: theme, isDark } = useAppTheme();
  const { horizontalPadding, sectionGap } = useResponsive();
  const insets = useSafeAreaInsets();
  const {
    dailyChallenge,
    filteredQuizzes,
    selectedDifficulty,
    previewQuiz,
    setDifficulty,
    openPreview,
    closePreview,
  } = useQuizzes();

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
            <Text style={[styles.title, { color: theme.text }]}>Quiz</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Pick a difficulty or jump into today&apos;s featured mixed trivia challenge.
            </Text>
          </View>

          {/* Daily Challenge Hero */}
          <View
            style={[
              styles.heroCard,
              getElevation('hero', isDark),
              { backgroundColor: theme.heroSurface, borderColor: theme.heroBorder },
            ]}>
            <View style={[styles.heroOrb, { backgroundColor: theme.heroGlow }]} />
            <View style={styles.heroTop}>
              <Badge label="DAILY MIX" variant="hero" />
              <Badge label={formatXp(dailyChallenge.xpReward)} variant="hero" />
            </View>
            <Text style={[styles.heroTitle, { color: theme.heroText }]}>
              {dailyChallenge.title}
            </Text>
            <Text style={[styles.heroMeta, { color: theme.heroTextMuted }]}>
              {dailyChallenge.questionCount} questions • {formatMinutes(dailyChallenge.durationMinutes)} • {dailyChallenge.difficulty}
            </Text>
            <Button
              label="Preview Daily Quiz"
              variant="hero"
              icon={{ ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }}
              onPress={() => openPreview(dailyChallenge)}
              fullWidth
            />
          </View>

          {/* Filter & Quiz List */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="All Quizzes"
              subtitle={`${filteredQuizzes.length} ready to play`}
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

      <QuizPreviewModal quiz={previewQuiz} onClose={closePreview} />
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
