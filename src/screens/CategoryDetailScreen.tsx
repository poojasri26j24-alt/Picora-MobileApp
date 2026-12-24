import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Button, ProgressBar, SurfaceCard } from '@/components';
import { BottomTabInset, MaxContentWidth, Radius, Spacing, Typography } from '@/constants';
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
  const { isBookmarked, toggleBookmark, recordRecentlyViewed } = useLibraryStore();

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

  const iconBg = isDark ? category.tintMutedDark : category.tintMutedLight;
  const progress = clampProgress(category.completedQuizzes, category.totalQuizzes);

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
            <Badge label={`${topics.length} Topics`} variant="primary" />
          </View>

          {/* Category Hero Card */}
          <SurfaceCard variant="elevated" style={styles.heroCard}>
            <View style={styles.heroHeader}>
              <View style={[styles.heroIcon, { backgroundColor: iconBg }]}>
                <SymbolView name={category.icon} size={26} tintColor={category.tint} />
              </View>
              <View style={styles.heroTitleBlock}>
                <Text style={[styles.heroOverline, { color: category.tint }]}>
                  CULTURAL STUDY GUIDE
                </Text>
                <Text style={[styles.heroTitle, { color: theme.text }]}>{category.name}</Text>
              </View>
            </View>
            <Text style={[styles.heroDescription, { color: theme.textSecondary }]}>
              {category.description}
            </Text>
            <View style={styles.progressBlock}>
              <View style={styles.progressMeta}>
                <Text style={[styles.progressLabel, { color: theme.textMuted }]}>
                  Quiz mastery progress
                </Text>
                <Text style={[styles.progressValue, { color: category.tint }]}>
                  {category.completedQuizzes}/{category.totalQuizzes} completed
                </Text>
              </View>
              <ProgressBar progress={progress} color={category.tint} height={7} />
            </View>
          </SurfaceCard>

          {/* Topics */}
          <View style={styles.topicsList}>
            {topics.map((topic, idx) => {
              const saved = isBookmarked(topic.id);
              const isSelected = initialTopicId === topic.id;

              return (
                <SurfaceCard
                  key={topic.id}
                  style={[
                    styles.topicCard,
                    isSelected && { borderColor: category.tint, borderWidth: 1.5 },
                  ]}>
                  {/* Topic Meta, Bookmark & Title */}
                  <View style={styles.topicHeader}>
                    <View style={styles.topicTopBar}>
                      <View style={styles.topicMetaRow}>
                        <Badge label={`Topic ${idx + 1}`} variant="primary" />
                        <Badge label={topic.level} variant="neutral" />
                        {saved ? <Badge label="Saved" variant="accent" /> : null}
                      </View>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={
                          saved
                            ? `Remove ${topic.title} from bookmarks`
                            : `Save ${topic.title}`
                        }
                        hitSlop={10}
                        onPress={() => toggleBookmark(topic.id)}
                        style={({ pressed }) => [
                          styles.bookmarkButton,
                          {
                            backgroundColor: saved
                              ? theme.primaryMuted
                              : theme.backgroundElement,
                          },
                          pressed && styles.pressed,
                        ]}>
                        <SymbolView
                          name={
                            saved
                              ? {
                                  ios: 'bookmark.fill',
                                  android: 'bookmark_added',
                                  web: 'bookmark_added',
                                }
                              : {
                                  ios: 'bookmark',
                                  android: 'bookmark_add',
                                  web: 'bookmark_add',
                                }
                          }
                          size={18}
                          tintColor={saved ? theme.primary : theme.textMuted}
                        />
                      </Pressable>
                    </View>
                    <View style={styles.readTimeRow}>
                      <SymbolView
                        name={{ ios: 'clock', android: 'schedule', web: 'schedule' }}
                        size={13}
                        tintColor={theme.textMuted}
                      />
                      <Text style={[styles.readTimeText, { color: theme.textMuted }]}>
                        {topic.readingMinutes} min read
                      </Text>
                    </View>
                    <Text style={[styles.topicTitle, { color: theme.text }]}>{topic.title}</Text>
                  </View>

                  {/* Introduction */}
                  <View style={styles.block}>
                    <Text style={[styles.sectionLabel, { color: category.tint }]}>
                      INTRODUCTION
                    </Text>
                    <Text style={[styles.bodyText, { color: theme.textSecondary }]}>
                      {topic.introduction}
                    </Text>
                  </View>

                  {/* Important Facts */}
                  <View style={styles.block}>
                    <View style={styles.labelWithIcon}>
                      <SymbolView
                        name={{
                          ios: 'checkmark.circle.fill',
                          android: 'fact_check',
                          web: 'fact_check',
                        }}
                        size={16}
                        tintColor={theme.accent}
                      />
                      <Text style={[styles.sectionLabel, { color: theme.accent }]}>
                        IMPORTANT FACTS
                      </Text>
                    </View>
                    <View style={styles.factsList}>
                      {topic.importantFacts.map((fact, factIndex) => (
                        <View key={factIndex} style={styles.factRow}>
                          <View style={[styles.factDot, { backgroundColor: category.tint }]} />
                          <Text style={[styles.factText, { color: theme.text }]}>{fact}</Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  {/* Examples */}
                  <View style={styles.block}>
                    <Text style={[styles.sectionLabel, { color: theme.info }]}>EXAMPLES</Text>
                    <View style={styles.examplesList}>
                      {topic.examples.map((example, exIndex) => (
                        <View
                          key={exIndex}
                          style={[
                            styles.exampleBox,
                            {
                              backgroundColor: theme.backgroundElement,
                              borderLeftColor: category.tint,
                            },
                          ]}>
                          <Text style={[styles.exampleText, { color: theme.textSecondary }]}>
                            {example}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  {/* Interesting Information */}
                  <View
                    style={[
                      styles.insightBox,
                      {
                        backgroundColor: isDark ? theme.warningMuted : '#FFF9EB',
                        borderColor: isDark ? 'rgba(251, 191, 36, 0.25)' : '#FDE6B1',
                      },
                    ]}>
                    <View style={styles.insightHeader}>
                      <SymbolView
                        name={{ ios: 'lightbulb.fill', android: 'lightbulb', web: 'lightbulb' }}
                        size={17}
                        tintColor={theme.warning}
                      />
                      <Text style={[styles.insightLabel, { color: theme.warning }]}>
                        INTERESTING INFORMATION
                      </Text>
                    </View>
                    <Text style={[styles.insightText, { color: theme.text }]}>
                      {topic.interestingInformation}
                    </Text>
                  </View>
                </SurfaceCard>
              );
            })}
          </View>

          {/* Bottom Action */}
          <SurfaceCard variant="tinted" style={styles.ctaCard}>
            <Text style={[styles.ctaTitle, { color: theme.text }]}>
              Ready to reinforce {category.name}?
            </Text>
            <Text style={[styles.ctaSubtitle, { color: theme.textSecondary }]}>
              Open the Quiz Hub to challenge your comprehension and earn points.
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
  heroCard: {
    gap: Spacing.three,
    padding: Spacing.four,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  heroIcon: {
    width: 54,
    height: 54,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitleBlock: {
    flex: 1,
    gap: 2,
  },
  heroOverline: {
    ...Typography.overline,
  },
  heroTitle: {
    ...Typography.heading,
    fontSize: 22,
    lineHeight: 28,
  },
  heroDescription: {
    ...Typography.body,
  },
  progressBlock: {
    gap: Spacing.oneHalf,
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
    gap: Spacing.four,
  },
  topicCard: {
    gap: Spacing.threeHalf,
    padding: Spacing.four,
  },
  topicHeader: {
    gap: Spacing.oneHalf,
  },
  topicTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  topicMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.two,
    flex: 1,
  },
  bookmarkButton: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  readTimeText: {
    ...Typography.caption,
  },
  topicTitle: {
    ...Typography.heading,
    fontSize: 20,
    lineHeight: 27,
  },
  block: {
    gap: Spacing.two,
  },
  labelWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.oneHalf,
  },
  sectionLabel: {
    ...Typography.overline,
    letterSpacing: 1,
  },
  bodyText: {
    ...Typography.body,
    lineHeight: 24,
  },
  factsList: {
    gap: Spacing.two,
  },
  factRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.twoHalf,
  },
  factDot: {
    width: 7,
    height: 7,
    borderRadius: Radius.pill,
    marginTop: 8,
  },
  factText: {
    ...Typography.body,
    flex: 1,
    fontSize: 14.5,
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
    fontSize: 14,
    lineHeight: 21,
  },
  insightBox: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.threeHalf,
    gap: Spacing.two,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.oneHalf,
  },
  insightLabel: {
    ...Typography.overline,
    letterSpacing: 0.9,
  },
  insightText: {
    ...Typography.body,
    fontSize: 14.5,
    lineHeight: 22,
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
