import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Button, ProgressBar, SectionHeader, SurfaceCard } from '@/components';
import { BottomTabInset, MaxContentWidth, Radius, Spacing, Typography } from '@/constants';
import { useQuizzes, useResponsive } from '@/hooks';
import { useAppTheme } from '@/stores';
import { clampProgress } from '@/utils';

export function LearnScreen() {
  const { colors: theme, isDark } = useAppTheme();
  const { horizontalPadding, sectionGap } = useResponsive();
  const insets = useSafeAreaInsets();
  const { visibleCategories, searchQuery, setSearchQuery } = useQuizzes();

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
          <View style={styles.header}>
            <Text style={[styles.overline, { color: theme.primary }]}>STUDY & DISCOVER</Text>
            <Text style={[styles.title, { color: theme.text }]}>Learn</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Explore Indian, Tamil, and world heritage across 10 curated categories.
            </Text>
          </View>

          {/* Search */}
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
              onChangeText={setSearchQuery}
              placeholder="Search learning topics..."
              placeholderTextColor={theme.textMuted}
              style={[styles.searchInput, { color: theme.text }]}
              returnKeyType="search"
            />
            {searchQuery.length > 0 ? (
              <Pressable onPress={() => setSearchQuery('')} hitSlop={10}>
                <SymbolView
                  name={{ ios: 'xmark.circle.fill', android: 'close', web: 'close' }}
                  size={17}
                  tintColor={theme.textMuted}
                />
              </Pressable>
            ) : null}
          </View>

          {/* Topic Tracks */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Learning Categories"
              subtitle={`${visibleCategories.length} cultural categories`}
            />

            <View style={styles.list}>
              {visibleCategories.length === 0 ? (
                <SurfaceCard style={styles.emptyCard}>
                  <Text style={[styles.emptyTitle, { color: theme.text }]}>
                    No categories match &quot;{searchQuery}&quot;
                  </Text>
                  <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                    Try Indian Culture, Tamil Culture, Festivals, Monuments, or Languages.
                  </Text>
                </SurfaceCard>
              ) : (
                visibleCategories.map((cat) => {
                  const iconBg = isDark ? cat.tintMutedDark : cat.tintMutedLight;
                  const progress = clampProgress(cat.completedQuizzes, cat.totalQuizzes);

                  return (
                    <Pressable
                      key={cat.id}
                      onPress={() => router.push('/quiz')}
                      style={({ pressed }) => pressed && styles.pressed}>
                      <SurfaceCard style={styles.trackCard}>
                        <View style={styles.trackRow}>
                          <View style={[styles.trackIcon, { backgroundColor: iconBg }]}>
                            <SymbolView name={cat.icon} size={22} tintColor={cat.tint} />
                          </View>
                          <View style={styles.trackBody}>
                            <View style={styles.trackHeader}>
                              <Text style={[styles.trackName, { color: theme.text }]} numberOfLines={1}>
                                {cat.name}
                              </Text>
                              <Badge
                                label={`${cat.completedQuizzes}/${cat.totalQuizzes}`}
                                variant="neutral"
                              />
                            </View>
                            <Text
                              style={[styles.trackDescription, { color: theme.textSecondary }]}
                              numberOfLines={2}>
                              {cat.description}
                            </Text>
                            <ProgressBar progress={progress} color={cat.tint} height={6} />
                          </View>
                        </View>
                      </SurfaceCard>
                    </Pressable>
                  );
                })
              )}
            </View>
          </View>

          {/* Study-to-Quiz CTA */}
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
  sectionBlock: {
    gap: Spacing.three,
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
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  emptyCard: {
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.five,
  },
  emptyTitle: {
    ...Typography.title,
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
});
