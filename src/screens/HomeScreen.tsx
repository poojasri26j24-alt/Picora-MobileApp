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
  SurfaceCard,
} from '@/components';
import {
  BottomTabInset,
  MaxContentWidth,
  Radius,
  Spacing,
  Typography,
} from '@/constants';
import { useColorScheme, useQuizzes, useTheme } from '@/hooks';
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
  const theme = useTheme();
  const isDark = useColorScheme() === 'dark';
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
    (Platform.OS === 'web' ? 88 : insets.bottom + BottomTabInset) + Spacing.four;

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, Spacing.three) + Spacing.two,
            paddingBottom: bottomPadding,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          {/* Header */}
          <View style={styles.header}>
            <QuizoraLogo size="md" />
            <View style={styles.headerRight}>
              <Badge label="Phase 1" variant="primary" />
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
              LEVEL {userStats.level} • DAILY DASHBOARD
            </Text>
            <Text style={[styles.displayTitle, { color: theme.text }]}>
              Hello, {userStats.displayName}
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Build your streak with bite-sized quizzes across tech, science, and logic.
            </Text>
          </View>

          {/* Quick Stats */}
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
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Total XP</Text>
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
              { backgroundColor: theme.heroSurface, borderColor: theme.heroBorder },
            ]}>
            <View style={styles.heroTopRow}>
              <Badge label="DAILY CHALLENGE" variant="hero" />
              <Badge label={formatXp(dailyChallenge.xpReward)} variant="hero" />
            </View>
            <Text style={[styles.heroTitle, { color: theme.heroText }]}>
              {dailyChallenge.title}
            </Text>
            <Text style={[styles.heroDescription, { color: theme.heroTextMuted }]}>
              {dailyChallenge.description}
            </Text>
            <View style={styles.heroMetaRow}>
              <View style={styles.heroMetaItem}>
                <SymbolView
                  name={{ ios: 'list.bullet', android: 'quiz', web: 'quiz' }}
                  size={15}
                  tintColor={theme.heroTextMuted}
                />
                <Text style={[styles.heroMetaText, { color: theme.heroTextMuted }]}>
                  {dailyChallenge.questionCount} questions
                </Text>
              </View>
              <View style={styles.heroMetaItem}>
                <SymbolView
                  name={{ ios: 'clock', android: 'schedule', web: 'schedule' }}
                  size={15}
                  tintColor={theme.heroTextMuted}
                />
                <Text style={[styles.heroMetaText, { color: theme.heroTextMuted }]}>
                  {formatMinutes(dailyChallenge.durationMinutes)}
                </Text>
              </View>
              <View style={styles.heroMetaItem}>
                <SymbolView
                  name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }}
                  size={15}
                  tintColor={theme.heroTextMuted}
                />
                <Text style={[styles.heroMetaText, { color: theme.heroTextMuted }]}>
                  {dailyChallenge.difficulty}
                </Text>
              </View>
            </View>
            <Button
              label="Preview Daily Quiz"
              variant="hero"
              icon={{ ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }}
              onPress={() => openPreview(dailyChallenge)}
              fullWidth
            />
          </View>

          {/* Categories Grid */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Categories</Text>
            <Pressable onPress={() => router.push('/explore')} hitSlop={8}>
              <Text style={[styles.sectionAction, { color: theme.primary }]}>View all</Text>
            </Pressable>
          </View>

          <View style={styles.categoryGrid}>
            {categories.map((category) => {
              const ratio = clampProgress(category.completedQuizzes, category.totalQuizzes);
              const iconBg = isDark ? category.tintMutedDark : category.tintMutedLight;

              return (
                <Pressable
                  key={category.id}
                  style={({ pressed }) => [styles.categoryCell, pressed && styles.pressed]}
                  onPress={() => router.push('/explore')}>
                  <SurfaceCard style={styles.categoryCard}>
                    <View style={[styles.categoryIcon, { backgroundColor: iconBg }]}>
                      <SymbolView name={category.icon} size={20} tintColor={category.tint} />
                    </View>
                    <Text style={[styles.categoryName, { color: theme.text }]} numberOfLines={1}>
                      {category.name}
                    </Text>
                    <Text style={[styles.categoryMeta, { color: theme.textMuted }]}>
                      {category.completedQuizzes}/{category.totalQuizzes} completed
                    </Text>
                    <ProgressBar progress={ratio} color={category.tint} />
                  </SurfaceCard>
                </Pressable>
              );
            })}
          </View>

          {/* Featured Quizzes with Difficulty Filter */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Featured Quizzes</Text>
            <Text style={[styles.countLabel, { color: theme.textMuted }]}>
              {filteredQuizzes.length} ready
            </Text>
          </View>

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
                  <View style={styles.quizCardTop}>
                    <Badge label={quiz.categoryName} variant="primary" />
                    <Badge
                      label={quiz.difficulty}
                      variant={getDifficultyBadgeVariant(quiz.difficulty)}
                    />
                  </View>
                  <Text style={[styles.quizTitle, { color: theme.text }]}>{quiz.title}</Text>
                  <Text
                    style={[styles.quizDescription, { color: theme.textSecondary }]}
                    numberOfLines={2}>
                    {quiz.description}
                  </Text>
                  <View style={styles.quizFooter}>
                    <Text style={[styles.quizMeta, { color: theme.textMuted }]}>
                      {quiz.questionCount} questions • {formatMinutes(quiz.durationMinutes)}
                    </Text>
                    <View style={styles.xpRow}>
                      <Text style={[styles.xpText, { color: theme.primary }]}>
                        {formatXp(quiz.xpReward)}
                      </Text>
                      <SymbolView
                        name={{
                          ios: 'chevron.right',
                          android: 'chevron_right',
                          web: 'chevron_right',
                        }}
                        size={16}
                        tintColor={theme.primary}
                      />
                    </View>
                  </View>
                </SurfaceCard>
              </Pressable>
            ))}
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
    paddingHorizontal: Spacing.three,
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.threeHalf,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  avatar: {
    width: 36,
    height: 36,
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
    gap: Spacing.one,
  },
  overline: {
    ...Typography.overline,
  },
  displayTitle: {
    ...Typography.display,
  },
  subtitle: {
    ...Typography.body,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.twoHalf,
    paddingHorizontal: Spacing.two,
  },
  statIcon: {
    width: 34,
    height: 34,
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
  },
  heroCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.threeHalf,
    gap: Spacing.twoHalf,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  heroTitle: {
    ...Typography.heading,
    fontSize: 22,
    lineHeight: 28,
  },
  heroDescription: {
    ...Typography.body,
  },
  heroMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
    paddingVertical: Spacing.one,
  },
  heroMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  heroMetaText: {
    ...Typography.caption,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.one,
  },
  sectionTitle: {
    ...Typography.heading,
  },
  sectionAction: {
    ...Typography.bodyMedium,
  },
  countLabel: {
    ...Typography.caption,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  categoryCell: {
    width: '48.5%',
    flexGrow: 1,
    minWidth: 148,
  },
  categoryCard: {
    gap: Spacing.two,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryName: {
    ...Typography.title,
  },
  categoryMeta: {
    ...Typography.caption,
  },
  filterRow: {
    gap: Spacing.two,
    paddingVertical: Spacing.half,
  },
  filterChip: {
    paddingHorizontal: Spacing.three,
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
    gap: Spacing.two,
  },
  quizCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  quizTitle: {
    ...Typography.title,
  },
  quizDescription: {
    ...Typography.body,
  },
  quizFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.one,
  },
  quizMeta: {
    ...Typography.caption,
  },
  xpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.half,
  },
  xpText: {
    ...Typography.caption,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
});
