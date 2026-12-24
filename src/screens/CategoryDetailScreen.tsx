import { Image } from 'expo-image';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppAssets } from '@/assets';
import { Badge, Button, ProgressBar, SurfaceCard, TopicCard } from '@/components';
import {
  BottomTabInset,
  getElevation,
  MaxContentWidth,
  Radius,
  Spacing,
  Typography,
} from '@/constants';
import { useResponsive } from '@/hooks';
import { learningService } from '@/services';
import { useAppTheme, useLibraryStore } from '@/stores';
import { clampProgress } from '@/utils';

export type CategoryDetailScreenProps = {
  categoryId: string;
  initialTopicId?: string;
};

export function CategoryDetailScreen({ categoryId, initialTopicId }: CategoryDetailScreenProps) {
  const { colors: theme, isDark } = useAppTheme();
  const { horizontalPadding, sectionGap } = useResponsive();
  const insets = useSafeAreaInsets();
  const {
    isBookmarked,
    isCompleted,
    toggleBookmark,
    recordRecentlyViewed,
  } = useLibraryStore();

  const category = useMemo(() => learningService.getCategoryById(categoryId), [categoryId]);
  const topics = useMemo(() => learningService.getTopicsByCategory(categoryId), [categoryId]);

  useEffect(() => {
    const targetId = initialTopicId ?? topics[0]?.id;
    if (targetId) {
      recordRecentlyViewed(targetId);
    }
  }, [initialTopicId, recordRecentlyViewed, topics]);

  const bottomPadding =
    (Platform.OS === 'web' ? 96 : insets.bottom + BottomTabInset) + Spacing.four;

  if (!category) {
    return (
      <View style={[styles.screen, styles.centerState, { backgroundColor: theme.background }]}>
        <SurfaceCard style={styles.notFoundCard}>
          <Text style={[styles.notFoundTitle, { color: theme.text }]}>Category Not Found</Text>
          <Text style={[styles.notFoundText, { color: theme.textSecondary }]}>
            This learning category is unavailable. Please return to Learn to explore all 10
            cultural subjects.
          </Text>
          <Button label="Back to Learn" onPress={() => router.replace('/learn')} fullWidth />
        </SurfaceCard>
      </View>
    );
  }

  const completedInCategory = topics.filter((topic) => isCompleted(topic.id)).length;
  const progress = clampProgress(completedInCategory, topics.length);
  const heroImage = AppAssets.cultureImages[category.id] ?? AppAssets.appIcon;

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
          {/* Top Back Bar */}
          <View style={styles.navBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to Learn"
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/learn'))}
              style={({ pressed }) => [
                styles.backButton,
                { backgroundColor: theme.card, borderColor: theme.cardBorder },
                pressed && styles.pressed,
              ]}>
              <SymbolView
                name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                size={18}
                tintColor={theme.text}
              />
              <Text style={[styles.backLabel, { color: theme.text }]}>Learn</Text>
            </Pressable>
            <Badge
              label={`${completedInCategory}/${topics.length} Completed`}
              variant={completedInCategory === topics.length ? 'accent' : 'primary'}
            />
          </View>

          {/* Cultural Banner */}
          <View
            style={[
              styles.heroFrame,
              getElevation('md', isDark),
              { borderColor: theme.cardBorder, backgroundColor: theme.backgroundElement },
            ]}>
            <Image
              source={heroImage}
              style={styles.heroImage}
              contentFit="cover"
              transition={260}
              accessibilityLabel={`${category.name} cultural banner`}
            />
          </View>

          {/* Category Summary */}
          <SurfaceCard variant="elevated" style={styles.heroCard}>
            <Text style={[styles.heroOverline, { color: category.tint }]}>
              CULTURAL LEARNING CATEGORY
            </Text>
            <Text style={[styles.heroTitle, { color: theme.text }]}>{category.name}</Text>
            <Text style={[styles.heroDescription, { color: theme.textSecondary }]}>
              {category.description}
            </Text>
            <View style={styles.progressBlock}>
              <View style={styles.progressMeta}>
                <Text style={[styles.progressLabel, { color: theme.textMuted }]}>
                  Lesson progress
                </Text>
                <Text style={[styles.progressValue, { color: category.tint }]}>
                  {Math.round(progress * 100)}%
                </Text>
              </View>
              <ProgressBar progress={progress} color={category.tint} height={7} />
            </View>
          </SurfaceCard>

          {/* Topic Cards linking to TopicDetailScreen */}
          <View style={styles.topicsList}>
            {topics.map((topic) => (
              <TopicCard
                key={topic.id}
                topic={topic}
                bookmarked={isBookmarked(topic.id)}
                completed={isCompleted(topic.id)}
                onPress={() => {
                  recordRecentlyViewed(topic.id);
                  router.push({
                    pathname: '/learn/topic/[topicId]',
                    params: { topicId: topic.id },
                  });
                }}
                onToggleBookmark={() => toggleBookmark(topic.id)}
              />
            ))}
          </View>

          {/* Bottom Action */}
          <SurfaceCard variant="tinted" style={styles.ctaCard}>
            <Text style={[styles.ctaTitle, { color: theme.text }]}>
              Ready to test {category.name}?
            </Text>
            <Text style={[styles.ctaSubtitle, { color: theme.textSecondary }]}>
              Visit the Quiz Hub to practice and earn points.
            </Text>
            <Button
              label="Practice in Quiz Hub"
              variant="primary"
              icon={{ ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }}
              onPress={() => router.push('/quiz')}
              fullWidth
            />
          </SurfaceCard>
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
  notFoundCard: {
    maxWidth: 420,
    width: '100%',
    gap: Spacing.three,
    alignItems: 'center',
  },
  notFoundTitle: {
    ...Typography.heading,
  },
  notFoundText: {
    ...Typography.body,
    textAlign: 'center',
  },
  scrollContent: {
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  navBar: {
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
  backLabel: {
    ...Typography.bodyMedium,
  },
  heroFrame: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    aspectRatio: 16 / 9,
    width: '100%',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroCard: {
    gap: Spacing.two,
    padding: Spacing.threeHalf,
  },
  heroOverline: {
    ...Typography.overline,
  },
  heroTitle: {
    ...Typography.heading,
    fontSize: 24,
    lineHeight: 30,
  },
  heroDescription: {
    ...Typography.body,
  },
  progressBlock: {
    gap: Spacing.oneHalf,
    paddingTop: Spacing.one,
  },
  progressMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    ...Typography.caption,
  },
  progressValue: {
    ...Typography.caption,
    fontWeight: '700',
  },
  topicsList: {
    gap: Spacing.twoHalf,
  },
  ctaCard: {
    gap: Spacing.twoHalf,
    padding: Spacing.four,
  },
  ctaTitle: {
    ...Typography.heading,
    fontSize: 18,
  },
  ctaSubtitle: {
    ...Typography.body,
  },
  pressed: {
    opacity: 0.78,
  },
});
