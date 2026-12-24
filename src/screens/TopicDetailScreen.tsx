import { Image } from 'expo-image';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppAssets } from '@/assets';
import { Badge, Button, SectionHeader, SurfaceCard, TopicCard } from '@/components';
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
import type { LearningTopic } from '@/types';

export type TopicDetailScreenProps = {
  topicId: string;
};

export function TopicDetailScreen({ topicId }: TopicDetailScreenProps) {
  const { colors: theme, isDark } = useAppTheme();
  const { horizontalPadding, sectionGap } = useResponsive();
  const insets = useSafeAreaInsets();
  const {
    isBookmarked,
    isCompleted,
    isLiked,
    toggleBookmark,
    toggleCompleted,
    toggleLike,
    recordRecentlyViewed,
  } = useLibraryStore();

  const topic = useMemo(() => learningService.getTopicById(topicId), [topicId]);
  const category = useMemo(
    () => (topic ? learningService.getCategoryById(topic.categoryId) : undefined),
    [topic],
  );
  const adjacent = useMemo(() => learningService.getAdjacentTopics(topicId), [topicId]);
  const relatedTopics = useMemo(() => learningService.getRelatedTopics(topicId, 3), [topicId]);

  useEffect(() => {
    if (topic) {
      recordRecentlyViewed(topic.id);
    }
  }, [topic, recordRecentlyViewed]);

  const bottomPadding =
    (Platform.OS === 'web' ? 96 : insets.bottom + BottomTabInset) + Spacing.four;

  if (!topic || !category) {
    return (
      <View style={[styles.screen, styles.centerState, { backgroundColor: theme.background }]}>
        <SurfaceCard style={styles.notFoundCard}>
          <Text style={[styles.notFoundTitle, { color: theme.text }]}>Topic Not Found</Text>
          <Text style={[styles.notFoundText, { color: theme.textSecondary }]}>
            This topic could not be loaded. Head back to Learn to browse all 20 cultural lessons.
          </Text>
          <Button label="Back to Learn" onPress={() => router.replace('/learn')} fullWidth />
        </SurfaceCard>
      </View>
    );
  }

  const saved = isBookmarked(topic.id);
  const completed = isCompleted(topic.id);
  const liked = isLiked(topic.id);
  const heroImage = AppAssets.cultureImages[category.id] ?? AppAssets.appIcon;

  const navigateToTopic = (target: LearningTopic) => {
    recordRecentlyViewed(target.id);
    router.replace({
      pathname: '/learn/topic/[topicId]',
      params: { topicId: target.id },
    });
  };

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
          {/* Top Action Bar */}
          <View style={styles.navBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={() =>
                router.canGoBack()
                  ? router.back()
                  : router.replace({
                      pathname: '/learn/[categoryId]',
                      params: { categoryId: category.id },
                    })
              }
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
              <Text style={[styles.backLabel, { color: theme.text }]} numberOfLines={1}>
                {category.name}
              </Text>
            </Pressable>

            <View style={styles.topActionsRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={liked ? 'Unlike topic' : 'Like topic'}
                onPress={() => toggleLike(topic.id)}
                style={({ pressed }) => [
                  styles.iconAction,
                  {
                    backgroundColor: liked ? theme.dangerMuted : theme.card,
                    borderColor: liked ? theme.danger : theme.cardBorder,
                  },
                  pressed && styles.pressed,
                ]}>
                <SymbolView
                  name={
                    liked
                      ? { ios: 'heart.fill', android: 'favorite', web: 'favorite' }
                      : { ios: 'heart', android: 'favorite_border', web: 'favorite_border' }
                  }
                  size={19}
                  tintColor={liked ? theme.danger : theme.text}
                />
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={saved ? 'Remove bookmark' : 'Save topic'}
                onPress={() => toggleBookmark(topic.id)}
                style={({ pressed }) => [
                  styles.iconAction,
                  {
                    backgroundColor: saved ? theme.primaryMuted : theme.card,
                    borderColor: saved ? theme.primary : theme.cardBorder,
                  },
                  pressed && styles.pressed,
                ]}>
                <SymbolView
                  name={
                    saved
                      ? { ios: 'bookmark.fill', android: 'bookmark_added', web: 'bookmark_added' }
                      : { ios: 'bookmark', android: 'bookmark_add', web: 'bookmark_add' }
                  }
                  size={19}
                  tintColor={saved ? theme.primary : theme.text}
                />
              </Pressable>
            </View>
          </View>

          {/* Cultural Hero Image */}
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
              transition={280}
              accessibilityLabel={`${category.name} cultural illustration`}
            />
          </View>

          {/* Title & Metadata */}
          <View style={styles.titleBlock}>
            <View style={styles.badgeRow}>
              <Badge label={category.name} variant="primary" />
              <Badge label={topic.level} variant="neutral" />
              {completed ? <Badge label="Completed" variant="accent" /> : null}
            </View>
            <Text style={[styles.title, { color: theme.text }]}>{topic.title}</Text>
            <Text style={[styles.meta, { color: theme.textMuted }]}>
              Lesson {adjacent.index + 1} of {adjacent.total} • {topic.readingMinutes} min read
            </Text>
          </View>

          {/* Explanation / Introduction */}
          <SurfaceCard style={styles.sectionCard}>
            <Text style={[styles.sectionLabel, { color: category.tint }]}>EXPLANATION</Text>
            <Text style={[styles.explanationText, { color: theme.text }]}>
              {topic.introduction}
            </Text>
          </SurfaceCard>

          {/* Important Facts */}
          <SurfaceCard style={styles.sectionCard}>
            <View style={styles.labelRow}>
              <SymbolView
                name={{ ios: 'checkmark.circle.fill', android: 'fact_check', web: 'fact_check' }}
                size={17}
                tintColor={theme.accent}
              />
              <Text style={[styles.sectionLabel, { color: theme.accent }]}>IMPORTANT FACTS</Text>
            </View>
            <View style={styles.factsList}>
              {topic.importantFacts.map((fact, idx) => (
                <View key={idx} style={styles.factRow}>
                  <View style={[styles.factBullet, { backgroundColor: category.tint }]} />
                  <Text style={[styles.factText, { color: theme.textSecondary }]}>{fact}</Text>
                </View>
              ))}
            </View>
          </SurfaceCard>

          {/* Examples */}
          <SurfaceCard style={styles.sectionCard}>
            <Text style={[styles.sectionLabel, { color: theme.info }]}>CULTURAL EXAMPLES</Text>
            <View style={styles.examplesList}>
              {topic.examples.map((example, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.exampleBox,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderLeftColor: category.tint,
                    },
                  ]}>
                  <Text style={[styles.exampleText, { color: theme.text }]}>{example}</Text>
                </View>
              ))}
            </View>
          </SurfaceCard>

          {/* Interesting Information */}
          <View
            style={[
              styles.insightBox,
              {
                backgroundColor: isDark ? theme.warningMuted : '#FFF9EB',
                borderColor: isDark ? 'rgba(251, 191, 36, 0.25)' : '#FDE6B1',
              },
            ]}>
            <View style={styles.labelRow}>
              <SymbolView
                name={{ ios: 'lightbulb.fill', android: 'lightbulb', web: 'lightbulb' }}
                size={18}
                tintColor={theme.warning}
              />
              <Text style={[styles.sectionLabel, { color: theme.warning }]}>
                INTERESTING INFORMATION
              </Text>
            </View>
            <Text style={[styles.insightText, { color: theme.text }]}>
              {topic.interestingInformation}
            </Text>
          </View>

          {/* Mark as Completed */}
          <SurfaceCard
            variant="elevated"
            style={[
              styles.completeCard,
              completed && {
                borderColor: theme.accent,
                backgroundColor: isDark ? theme.accentMuted : '#F2FCF7',
              },
            ]}>
            <View style={styles.completeHeader}>
              <View
                style={[
                  styles.completeIcon,
                  { backgroundColor: completed ? theme.accent : theme.primaryMuted },
                ]}>
                <SymbolView
                  name={
                    completed
                      ? {
                          ios: 'checkmark.circle.fill',
                          android: 'check_circle',
                          web: 'check_circle',
                        }
                      : { ios: 'circle', android: 'task_alt', web: 'task_alt' }
                  }
                  size={20}
                  tintColor={completed ? '#FFFFFF' : theme.primary}
                />
              </View>
              <View style={styles.completeTextBlock}>
                <Text style={[styles.completeTitle, { color: theme.text }]}>
                  {completed ? 'Topic Completed!' : 'Finished reading this lesson?'}
                </Text>
                <Text style={[styles.completeSubtitle, { color: theme.textSecondary }]}>
                  {completed
                    ? 'Great work — this lesson counts toward your learning progress.'
                    : 'Mark it completed to track your cultural mastery.'}
                </Text>
              </View>
            </View>
            <Button
              label={completed ? 'Completed — Tap to Undo' : 'Mark as Completed'}
              variant={completed ? 'secondary' : 'primary'}
              onPress={() => toggleCompleted(topic.id)}
              fullWidth
            />
          </SurfaceCard>

          {/* Previous / Next Topic Navigation */}
          <View style={styles.prevNextRow}>
            {adjacent.previous ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => adjacent.previous && navigateToTopic(adjacent.previous)}
                style={({ pressed }) => [styles.navCardWrap, pressed && styles.pressed]}>
                <SurfaceCard style={styles.navCard}>
                  <Text style={[styles.navDirection, { color: theme.textMuted }]}>← Previous</Text>
                  <Text style={[styles.navTopicTitle, { color: theme.text }]} numberOfLines={2}>
                    {adjacent.previous.title}
                  </Text>
                </SurfaceCard>
              </Pressable>
            ) : (
              <View style={styles.navCardWrap} />
            )}

            {adjacent.next ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => adjacent.next && navigateToTopic(adjacent.next)}
                style={({ pressed }) => [styles.navCardWrap, pressed && styles.pressed]}>
                <SurfaceCard style={[styles.navCard, styles.navCardRight]}>
                  <Text style={[styles.navDirection, { color: theme.primary }]}>Next →</Text>
                  <Text
                    style={[styles.navTopicTitle, styles.textRight, { color: theme.text }]}
                    numberOfLines={2}>
                    {adjacent.next.title}
                  </Text>
                </SurfaceCard>
              </Pressable>
            ) : (
              <View style={styles.navCardWrap} />
            )}
          </View>

          {/* Related Topics */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Related Topics"
              subtitle="Continue exploring connected heritage"
            />
            <View style={styles.relatedList}>
              {relatedTopics.map((related) => (
                <TopicCard
                  key={related.id}
                  topic={related}
                  bookmarked={isBookmarked(related.id)}
                  completed={isCompleted(related.id)}
                  onPress={() => navigateToTopic(related)}
                  onToggleBookmark={() => toggleBookmark(related.id)}
                />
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
    maxWidth: '78%',
  },
  backLabel: {
    ...Typography.bodyMedium,
    flexShrink: 1,
  },
  topActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.oneHalf,
  },
  iconAction: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
  titleBlock: {
    gap: Spacing.oneHalf,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  title: {
    ...Typography.display,
    fontSize: 27,
    lineHeight: 34,
  },
  meta: {
    ...Typography.caption,
  },
  sectionCard: {
    gap: Spacing.twoHalf,
    padding: Spacing.threeHalf,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.oneHalf,
  },
  sectionLabel: {
    ...Typography.overline,
    letterSpacing: 1,
  },
  explanationText: {
    ...Typography.body,
    fontSize: 15.5,
    lineHeight: 25,
  },
  factsList: {
    gap: Spacing.two,
  },
  factRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.twoHalf,
  },
  factBullet: {
    width: 7,
    height: 7,
    borderRadius: Radius.pill,
    marginTop: 8,
  },
  factText: {
    ...Typography.body,
    flex: 1,
    lineHeight: 22,
  },
  examplesList: {
    gap: Spacing.two,
  },
  exampleBox: {
    borderRadius: Radius.md,
    borderLeftWidth: 3,
    paddingVertical: Spacing.twoHalf,
    paddingHorizontal: Spacing.three,
  },
  exampleText: {
    ...Typography.body,
    fontSize: 14.5,
    lineHeight: 22,
  },
  insightBox: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.threeHalf,
    gap: Spacing.two,
  },
  insightText: {
    ...Typography.body,
    fontSize: 14.5,
    lineHeight: 23,
  },
  completeCard: {
    gap: Spacing.three,
    padding: Spacing.threeHalf,
  },
  completeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  completeIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeTextBlock: {
    flex: 1,
    gap: 2,
  },
  completeTitle: {
    ...Typography.title,
  },
  completeSubtitle: {
    ...Typography.caption,
    lineHeight: 18,
  },
  prevNextRow: {
    flexDirection: 'row',
    gap: Spacing.twoHalf,
  },
  navCardWrap: {
    flex: 1,
  },
  navCard: {
    gap: Spacing.one,
    padding: Spacing.three,
    minHeight: 84,
    justifyContent: 'center',
  },
  navCardRight: {
    alignItems: 'flex-end',
  },
  navDirection: {
    ...Typography.overline,
    letterSpacing: 0.6,
  },
  navTopicTitle: {
    ...Typography.bodyMedium,
    fontSize: 13.5,
    lineHeight: 18,
  },
  textRight: {
    textAlign: 'right',
  },
  sectionBlock: {
    gap: Spacing.three,
  },
  relatedList: {
    gap: Spacing.twoHalf,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
});
