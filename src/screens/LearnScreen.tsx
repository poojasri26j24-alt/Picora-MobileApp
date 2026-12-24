import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Badge,
  Button,
  ProgressBar,
  SectionHeader,
  SurfaceCard,
  TopicCard,
} from '@/components';
import { BottomTabInset, MaxContentWidth, Radius, Spacing, Typography } from '@/constants';
import { contentRegistry } from '@/data';
import { useQuizzes, useResponsive } from '@/hooks';
import { learningService } from '@/services';
import { useAppTheme, useLibraryStore } from '@/stores';
import type { LearningTopic } from '@/types';
import { clampProgress } from '@/utils';

type LearnMode = 'discover' | 'saved';

export function LearnScreen() {
  const { colors: theme, isDark } = useAppTheme();
  const { horizontalPadding, sectionGap } = useResponsive();
  const insets = useSafeAreaInsets();
  const { searchQuery, setSearchQuery } = useQuizzes();
  const {
    bookmarkedTopicIds,
    recentlyViewedIds,
    selectedCategoryFilter,
    isBookmarked,
    isCompleted,
    toggleBookmark,
    recordRecentlyViewed,
    clearRecentlyViewed,
    setCategoryFilter,
  } = useLibraryStore();

  const [mode, setMode] = useState<LearnMode>('discover');

  const allCategories = contentRegistry.getCategories();
  const isFiltering = searchQuery.trim().length > 0 || selectedCategoryFilter !== 'all';

  const popularTopics = useMemo(() => learningService.getPopularTopics(), []);
  const recentTopics = useMemo(
    () => learningService.getTopicsByIds(recentlyViewedIds),
    [recentlyViewedIds],
  );
  const savedTopics = useMemo(
    () => learningService.getTopicsByIds(bookmarkedTopicIds),
    [bookmarkedTopicIds],
  );
  const filteredTopics = useMemo(
    () =>
      learningService.filterAndSearchTopics({
        query: searchQuery,
        categoryId: selectedCategoryFilter,
      }),
    [searchQuery, selectedCategoryFilter],
  );

  const openTopic = (topic: LearningTopic) => {
    recordRecentlyViewed(topic.id);
    router.push({
      pathname: '/learn/topic/[topicId]',
      params: { topicId: topic.id },
    });
  };

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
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
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={[styles.inner, { gap: sectionGap }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerRow}>
              <View style={styles.headerText}>
                <Text style={[styles.overline, { color: theme.primary }]}>
                  DISCOVER & BOOKMARKS
                </Text>
                <Text style={[styles.title, { color: theme.text }]}>Learn</Text>
              </View>
              <Pressable
                onPress={() => setMode(mode === 'saved' ? 'discover' : 'saved')}
                style={({ pressed }) => pressed && styles.pressed}>
                <Badge label={`${bookmarkedTopicIds.length} Saved`} variant="primary" />
              </Pressable>
            </View>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Search topics, filter by category, revisit recent reads, and save favourites.
            </Text>
          </View>

          {/* Search Bar */}
          <View
            style={[
              styles.searchBox,
              { backgroundColor: theme.card, borderColor: theme.cardBorder },
            ]}>
            <SymbolView
              name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
              size={18}
              tintColor={theme.textMuted}
            />
            <TextInput
              value={searchQuery}
              onChangeText={(text) => {
                setSearchQuery(text);
                if (mode === 'saved' && text.trim().length > 0) {
                  setMode('discover');
                }
              }}
              placeholder="Search topics, facts, or categories..."
              placeholderTextColor={theme.textMuted}
              style={[styles.searchInput, { color: theme.text }]}
              returnKeyType="search"
            />
            {searchQuery.length > 0 ? (
              <Pressable
                accessibilityLabel="Clear search"
                onPress={() => setSearchQuery('')}
                hitSlop={10}>
                <SymbolView
                  name={{ ios: 'xmark.circle.fill', android: 'close', web: 'close' }}
                  size={17}
                  tintColor={theme.textMuted}
                />
              </Pressable>
            ) : null}
          </View>

          {/* Discover / Saved Switcher */}
          <View
            style={[
              styles.modeTrack,
              { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder },
            ]}>
            <Pressable
              onPress={() => setMode('discover')}
              style={[
                styles.modePill,
                mode === 'discover' && {
                  backgroundColor: theme.card,
                  borderColor: theme.cardBorder,
                  borderWidth: 1,
                },
              ]}>
              <SymbolView
                name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }}
                size={15}
                tintColor={mode === 'discover' ? theme.primary : theme.textMuted}
              />
              <Text
                style={[
                  styles.modeLabel,
                  { color: mode === 'discover' ? theme.text : theme.textSecondary },
                ]}>
                Discover
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setMode('saved')}
              style={[
                styles.modePill,
                mode === 'saved' && {
                  backgroundColor: theme.card,
                  borderColor: theme.cardBorder,
                  borderWidth: 1,
                },
              ]}>
              <SymbolView
                name={{ ios: 'bookmark.fill', android: 'bookmark', web: 'bookmark' }}
                size={15}
                tintColor={mode === 'saved' ? theme.primary : theme.textMuted}
              />
              <Text
                style={[
                  styles.modeLabel,
                  { color: mode === 'saved' ? theme.text : theme.textSecondary },
                ]}>
                Bookmarks ({bookmarkedTopicIds.length})
              </Text>
            </Pressable>
          </View>

          {mode === 'saved' ? (
            /* Bookmarks View */
            <View style={styles.sectionBlock}>
              <SectionHeader
                title="Saved Topics"
                subtitle={`${savedTopics.length} favourite ${savedTopics.length === 1 ? 'topic' : 'topics'}`}
              />
              {savedTopics.length === 0 ? (
                <SurfaceCard style={styles.emptyCard}>
                  <View style={[styles.emptyIcon, { backgroundColor: theme.primaryMuted }]}>
                    <SymbolView
                      name={{ ios: 'bookmark', android: 'bookmark_add', web: 'bookmark_add' }}
                      size={24}
                      tintColor={theme.primary}
                    />
                  </View>
                  <Text style={[styles.emptyTitle, { color: theme.text }]}>
                    No saved topics yet
                  </Text>
                  <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                    Tap the bookmark icon on any lesson to save your favourites here.
                  </Text>
                  <Button
                    label="Discover Topics"
                    variant="primary"
                    onPress={() => setMode('discover')}
                  />
                </SurfaceCard>
              ) : (
                <View style={styles.list}>
                  {savedTopics.map((topic) => (
                    <TopicCard
                      key={topic.id}
                      topic={topic}
                      bookmarked={isBookmarked(topic.id)}
                      completed={isCompleted(topic.id)}
                      onPress={() => openTopic(topic)}
                      onToggleBookmark={() => toggleBookmark(topic.id)}
                    />
                  ))}
                </View>
              )}
            </View>
          ) : (
            /* Discover View */
            <>
              {/* Category Filter Chips */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterRow}>
                <Pressable
                  onPress={() => setCategoryFilter('all')}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor:
                        selectedCategoryFilter === 'all' ? theme.primary : theme.card,
                      borderColor:
                        selectedCategoryFilter === 'all' ? theme.primary : theme.cardBorder,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.filterChipText,
                      {
                        color:
                          selectedCategoryFilter === 'all'
                            ? theme.primaryForeground
                            : theme.textSecondary,
                      },
                    ]}>
                    All Categories
                  </Text>
                </Pressable>

                {allCategories.map((cat) => {
                  const active = selectedCategoryFilter === cat.id;
                  return (
                    <Pressable
                      key={cat.id}
                      onPress={() => setCategoryFilter(active ? 'all' : cat.id)}
                      style={[
                        styles.filterChip,
                        {
                          backgroundColor: active ? cat.tint : theme.card,
                          borderColor: active ? cat.tint : theme.cardBorder,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.filterChipText,
                          { color: active ? '#FFFFFF' : theme.textSecondary },
                        ]}>
                        {cat.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {isFiltering ? (
                /* Filtered Search Results */
                <View style={styles.sectionBlock}>
                  <SectionHeader
                    title="Matching Topics"
                    subtitle={`${filteredTopics.length} ${filteredTopics.length === 1 ? 'result' : 'results'}`}
                    actionLabel="Reset"
                    onActionPress={resetFilters}
                  />
                  {filteredTopics.length === 0 ? (
                    <SurfaceCard style={styles.emptyCard}>
                      <Text style={[styles.emptyTitle, { color: theme.text }]}>
                        No matching topics found
                      </Text>
                      <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                        Try searching for Sangam, Diwali, temples, scripts, or reset your filter.
                      </Text>
                      <Button label="Reset Filters" variant="secondary" onPress={resetFilters} />
                    </SurfaceCard>
                  ) : (
                    <View style={styles.list}>
                      {filteredTopics.map((topic) => (
                        <TopicCard
                          key={topic.id}
                          topic={topic}
                          bookmarked={isBookmarked(topic.id)}
                          completed={isCompleted(topic.id)}
                          onPress={() => openTopic(topic)}
                          onToggleBookmark={() => toggleBookmark(topic.id)}
                        />
                      ))}
                    </View>
                  )}
                </View>
              ) : (
                /* Default Curated Discovery View */
                <>
                  {/* Popular Topics */}
                  <View style={styles.sectionBlock}>
                    <SectionHeader
                      title="Popular Topics"
                      subtitle="Most explored cultural lessons"
                    />
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.horizontalRow}>
                      {popularTopics.map((topic) => (
                        <View key={topic.id} style={styles.horizontalCardWrap}>
                          <TopicCard
                            topic={topic}
                            bookmarked={isBookmarked(topic.id)}
                            completed={isCompleted(topic.id)}
                            onPress={() => openTopic(topic)}
                            onToggleBookmark={() => toggleBookmark(topic.id)}
                            compact
                          />
                        </View>
                      ))}
                    </ScrollView>
                  </View>

                  {/* Recently Viewed Topics */}
                  {recentTopics.length > 0 ? (
                    <View style={styles.sectionBlock}>
                      <SectionHeader
                        title="Recently Viewed"
                        subtitle="Continue reading your recent topics"
                        actionLabel="Clear"
                        onActionPress={clearRecentlyViewed}
                      />
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.horizontalRow}>
                        {recentTopics.map((topic) => (
                          <View key={topic.id} style={styles.horizontalCardWrap}>
                            <TopicCard
                              topic={topic}
                              bookmarked={isBookmarked(topic.id)}
                              completed={isCompleted(topic.id)}
                              onPress={() => openTopic(topic)}
                              onToggleBookmark={() => toggleBookmark(topic.id)}
                              compact
                            />
                          </View>
                        ))}
                      </ScrollView>
                    </View>
                  ) : null}

                  {/* All 10 Learning Categories */}
                  <View style={styles.sectionBlock}>
                    <SectionHeader
                      title="All Categories"
                      subtitle="10 cultural subjects • 20 full lessons"
                    />
                    <View style={styles.list}>
                      {allCategories.map((cat) => {
                        const iconBg = isDark ? cat.tintMutedDark : cat.tintMutedLight;
                        const progress = clampProgress(cat.completedQuizzes, cat.totalQuizzes);
                        const topicCount = learningService.getTopicCountForCategory(cat.id);

                        return (
                          <Pressable
                            key={cat.id}
                            accessibilityRole="button"
                            accessibilityLabel={`Open ${cat.name} lessons`}
                            onPress={() =>
                              router.push({
                                pathname: '/learn/[categoryId]',
                                params: { categoryId: cat.id },
                              })
                            }
                            style={({ pressed }) => pressed && styles.pressed}>
                            <SurfaceCard style={styles.trackCard}>
                              <View style={styles.trackRow}>
                                <View style={[styles.trackIcon, { backgroundColor: iconBg }]}>
                                  <SymbolView name={cat.icon} size={22} tintColor={cat.tint} />
                                </View>
                                <View style={styles.trackBody}>
                                  <View style={styles.trackHeader}>
                                    <Text
                                      style={[styles.trackName, { color: theme.text }]}
                                      numberOfLines={1}>
                                      {cat.name}
                                    </Text>
                                    <Badge label={`${topicCount} topics`} variant="neutral" />
                                  </View>
                                  <Text
                                    style={[styles.trackDescription, { color: theme.textSecondary }]}
                                    numberOfLines={2}>
                                    {cat.description}
                                  </Text>
                                  <View style={styles.progressFooter}>
                                    <View style={styles.progressFlex}>
                                      <ProgressBar progress={progress} color={cat.tint} height={6} />
                                    </View>
                                    <Text style={[styles.readCta, { color: cat.tint }]}>
                                      Read →
                                    </Text>
                                  </View>
                                </View>
                              </View>
                            </SurfaceCard>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                </>
              )}

              {/* Quiz CTA */}
              <SurfaceCard variant="tinted" style={styles.ctaCard}>
                <Text style={[styles.ctaTitle, { color: theme.text }]}>
                  Ready to test what you learned?
                </Text>
                <Text style={[styles.ctaSubtitle, { color: theme.textSecondary }]}>
                  Jump straight into a quick challenge and build your streak.
                </Text>
                <Button
                  label="Go to Quiz Hub"
                  variant="primary"
                  icon={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
                  onPress={() => router.push('/quiz')}
                  fullWidth
                />
              </SurfaceCard>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  headerText: {
    flex: 1,
    gap: Spacing.half,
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
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.twoHalf,
    borderRadius: Radius.lg,
    borderWidth: 1,
    paddingHorizontal: Spacing.threeHalf,
    minHeight: 50,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
    paddingVertical: Spacing.two,
  },
  modeTrack: {
    flexDirection: 'row',
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.one,
    gap: Spacing.one,
  },
  modePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.oneHalf,
    paddingVertical: Spacing.two,
    borderRadius: Radius.sm,
    minHeight: 42,
  },
  modeLabel: {
    ...Typography.caption,
    fontWeight: '700',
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
  sectionBlock: {
    gap: Spacing.three,
  },
  horizontalRow: {
    gap: Spacing.twoHalf,
    paddingRight: Spacing.two,
  },
  horizontalCardWrap: {
    width: 266,
  },
  list: {
    gap: Spacing.twoHalf,
  },
  trackCard: {
    padding: Spacing.threeHalf,
  },
  trackRow: {
    flexDirection: 'row',
    gap: Spacing.three,
    alignItems: 'center',
  },
  trackIcon: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackBody: {
    flex: 1,
    gap: Spacing.oneHalf,
  },
  trackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  trackName: {
    ...Typography.title,
    flex: 1,
  },
  trackDescription: {
    ...Typography.body,
    fontSize: 13.5,
    lineHeight: 19,
  },
  progressFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.twoHalf,
    paddingTop: 2,
  },
  progressFlex: {
    flex: 1,
  },
  readCta: {
    ...Typography.caption,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    gap: Spacing.twoHalf,
    paddingVertical: Spacing.five,
    paddingHorizontal: Spacing.four,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    ...Typography.title,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...Typography.body,
    textAlign: 'center',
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
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
});
