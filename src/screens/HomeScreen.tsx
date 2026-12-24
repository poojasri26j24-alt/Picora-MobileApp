import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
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
import { useQuizzes, useResponsive } from '@/hooks';
import { useAppTheme } from '@/stores';
import type { Difficulty } from '@/types';
import {
  clampProgress,
  formatMinutes,
  formatNumber,
  formatStreak,
  formatXp,
  getDifficultyBadgeVariant,
} from '@/utils';

const DIFFICULTY_FILTERS: ('All' | Difficulty)[] = ['All', 'Easy', 'Medium', 'Hard'];

export function HomeScreen() {
  const { colors: theme, isDark } = useAppTheme();
  const { horizontalPadding, categoryColumns, sectionGap, isTablet } = useResponsive();
  const insets = useSafeAreaInsets();
  const {
    categories,
    filteredQuizzes,
    dailyChallenge,
    userStats,
    selectedDifficulty,
    previewQuiz,
    setDifficulty,
    openPreview,
    closePreview,
  } = useQuizzes();

  const bottomPadding =
    (Platform.OS === 'web' ? 96 : insets.bottom + BottomTabInset) + Spacing.four;

  const categoryGap = Spacing.twoHalf;
  const categoryItemBasis = categoryColumns === 3 ? '31.5%' : '47.5%';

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
          {/* Calm Top Bar */}
          <View style={styles.header}>
            <QuizoraLogo size="md" />
            <View style={styles.headerRight}>
              <ThemeIconButton />
              <View
                style={[
                  styles.avatar,
                  { backgroundColor: theme.primaryMuted, borderColor: theme.primary },
                ]}>
                <Text style={[styles.avatarText, { color: theme.primary }]}>
                  {userStats.initials}
                </Text>
              </View>
            </View>
          </View>

          {/* Greeting */}
          <View style={styles.greetingBlock}>
            <Text style={[styles.overline, { color: theme.primary }]}>
              LEVEL {userStats.level} • DAILY FOCUS
            </Text>
            <Text style={[styles.displayTitle, { color: theme.text }]}>
              Welcome back, {userStats.displayName}
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Short, focused quizzes designed for calm daily progress.
            </Text>
          </View>

          {/* Balanced Stats Strip */}
          <View style={styles.statsRow}>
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
                {formatStreak(userStats.streakDays)}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Streak</Text>
            </SurfaceCard>

            <SurfaceCard style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: theme.primaryMuted }]}>
                <SymbolView
                  name={{ ios: 'bolt.fill', android: 'bolt', web: 'bolt' }}
                  size={18}
                  tintColor={theme.primary}
                />
              </View>
              <Text style={[styles.statValue, { color: theme.text }]}>
                {formatNumber(userStats.totalXp)}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>XP</Text>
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
                {userStats.accuracyPercent}%
              </Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Accuracy</Text>
            </SurfaceCard>
          </View>

          {/* Daily Challenge Hero Card */}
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
              <Badge label="DAILY QUIZ" variant="hero" />
              <Badge label={formatXp(dailyChallenge.xpReward)} variant="hero" />
            </View>
            <View style={styles.heroTextBlock}>
              <Text style={[styles.heroTitle, { color: theme.heroText }]}>
                {dailyChallenge.title}
              </Text>
              <Text style={[styles.heroDescription, { color: theme.heroTextMuted }]}>
                {dailyChallenge.questionCount} questions • {formatMinutes(dailyChallenge.durationMinutes)} • {dailyChallenge.difficulty}
              </Text>
            </View>
            <Button
              label="Preview Challenge"
              variant="hero"
              icon={{ ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }}
              onPress={() => openPreview(dailyChallenge)}
              fullWidth
            />
          </View>

          {/* Topics Grid */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Topics"
              subtitle="Pick a subject to explore"
              actionLabel="See all"
              onActionPress={() => router.push('/explore')}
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
                    onPress={() => router.push('/explore')}>
                    <SurfaceCard style={styles.categoryCard}>
                      <View style={[styles.categoryIcon, { backgroundColor: iconBg }]}>
                        <SymbolView name={category.icon} size={20} tintColor={category.tint} />
                      </View>
                      <Text style={[styles.categoryName, { color: theme.text }]} numberOfLines={1}>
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

          {/* Featured Quizzes */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Featured"
              subtitle={`${filteredQuizzes.length} quizzes available`}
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

            <View style={styles.quizList}>
              {filteredQuizzes.map((quiz) => (
                <Pressable
                  key={quiz.id}
                  onPress={() => openPreview(quiz)}
                  style={({ pressed }) => pressed && styles.pressed}>
                  <SurfaceCard style={styles.quizCard}>
                    <View style={styles.quizBody}>
                      <View style={styles.quizMetaTop}>
                        <Badge
                          label={quiz.difficulty}
                          variant={getDifficultyBadgeVariant(quiz.difficulty)}
                        />
                        <Text style={[styles.quizCategory, { color: theme.textMuted }]}>
                          {quiz.categoryName}
                        </Text>
                      </View>
                      <Text style={[styles.quizTitle, { color: theme.text }]}>{quiz.title}</Text>
                      <View style={styles.quizFooter}>
                        <Text style={[styles.quizMeta, { color: theme.textSecondary }]}>
                          {quiz.questionCount} questions • {formatMinutes(quiz.durationMinutes)}
                        </Text>
                        <Text style={[styles.xpText, { color: theme.primary }]}>
                          {formatXp(quiz.xpReward)}
                        </Text>
                      </View>
                    </View>
                    <View
                      style={[
                        styles.quizArrow,
                        { backgroundColor: theme.backgroundElement },
                      ]}>
                      <SymbolView
                        name={{
                          ios: 'chevron.right',
                          android: 'chevron_right',
                          web: 'chevron_right',
                        }}
                        size={18}
                        tintColor={theme.textSecondary}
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
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...Typography.caption,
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
    maxWidth: 460,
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
    paddingHorizontal: Spacing.two,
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
    fontSize: 19,
  },
  statLabel: {
    ...Typography.caption,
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
  quizList: {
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
  quizMetaTop: {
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
  quizFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    paddingTop: Spacing.half,
  },
  quizMeta: {
    ...Typography.caption,
  },
  xpText: {
    ...Typography.caption,
    fontWeight: '700',
  },
  quizArrow: {
    width: 34,
    height: 34,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
});
