import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Badge,
  Button,
  ProgressBar,
  SectionHeader,
  SurfaceCard,
  ThemeSegmentedControl,
} from '@/components';
import { BottomTabInset, MaxContentWidth, Radius, Spacing, Typography } from '@/constants';
import { useQuizzes, useResponsive } from '@/hooks';
import { useAppTheme } from '@/stores';
import { clampProgress } from '@/utils';

export function ExploreScreen() {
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
            <Text style={[styles.overline, { color: theme.primary }]}>
              QUIZORA • EXPLORE & THEME
            </Text>
            <Text style={[styles.title, { color: theme.text }]}>Explore</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Browse topic tracks and personalize light or dark appearance.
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
              placeholder="Search topics..."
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

          {/* Appearance Card */}
          <SurfaceCard style={styles.appearanceCard}>
            <View style={styles.appearanceHeader}>
              <View style={[styles.appearanceIcon, { backgroundColor: theme.primaryMuted }]}>
                <SymbolView
                  name={{ ios: 'paintbrush.fill', android: 'palette', web: 'palette' }}
                  size={18}
                  tintColor={theme.primary}
                />
              </View>
              <View style={styles.appearanceText}>
                <Text style={[styles.cardHeading, { color: theme.text }]}>Appearance</Text>
                <Text style={[styles.cardCaption, { color: theme.textMuted }]}>
                  Currently using {isDark ? 'Dark' : 'Light'} theme
                </Text>
              </View>
            </View>
            <ThemeSegmentedControl />
          </SurfaceCard>

          {/* Categories Catalog */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Topic Tracks"
              subtitle={`${visibleCategories.length} categories`}
            />

            <View style={styles.list}>
              {visibleCategories.length === 0 ? (
                <SurfaceCard style={styles.emptyCard}>
                  <Text style={[styles.emptyTitle, { color: theme.text }]}>
                    No topics match &quot;{searchQuery}&quot;
                  </Text>
                  <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                    Try Indian Culture, Tamil Culture, Festivals, or Monuments.
                  </Text>
                </SurfaceCard>
              ) : (
                visibleCategories.map((cat) => {
                  const iconBg = isDark ? cat.tintMutedDark : cat.tintMutedLight;
                  const progress = clampProgress(cat.completedQuizzes, cat.totalQuizzes);

                  return (
                    <Pressable
                      key={cat.id}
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
                              <Text style={[styles.trackName, { color: theme.text }]}>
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

          {/* Quick Navigation */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Quick Actions"
              subtitle="Jump straight to learning, quizzes, or settings"
            />
            <SurfaceCard style={styles.designCard}>
              <View style={styles.buttonShowcase}>
                <Button
                  label="Browse All Topics"
                  variant="primary"
                  onPress={() => router.push('/learn')}
                  style={styles.demoBtn}
                />
                <Button
                  label="Start a Quiz"
                  variant="secondary"
                  onPress={() => router.push('/quiz')}
                  style={styles.demoBtn}
                />
              </View>
              <Button
                label="Open App Settings"
                variant="ghost"
                onPress={() => router.push('/profile/settings')}
                fullWidth
              />
            </SurfaceCard>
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
  appearanceCard: {
    gap: Spacing.three,
  },
  appearanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.twoHalf,
  },
  appearanceIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appearanceText: {
    flex: 1,
    gap: 2,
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
  },
  trackDescription: {
    ...Typography.body,
    fontSize: 13.5,
    lineHeight: 19,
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
  designCard: {
    gap: Spacing.three,
  },
  cardHeading: {
    ...Typography.title,
  },
  cardCaption: {
    ...Typography.caption,
  },
  swatchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.twoHalf,
  },
  swatchItem: {
    width: '30%',
    flexGrow: 1,
    gap: Spacing.one,
  },
  swatchColor: {
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  buttonShowcase: {
    flexDirection: 'row',
    gap: Spacing.twoHalf,
  },
  demoBtn: {
    flex: 1,
  },
  pressed: {
    opacity: 0.85,
  },
});
