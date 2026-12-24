import { SymbolView } from 'expo-symbols';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Button, ProgressBar, SurfaceCard } from '@/components';
import {
  BottomTabInset,
  MaxContentWidth,
  Radius,
  Spacing,
  Typography,
} from '@/constants';
import { PHASE_ROADMAP } from '@/data';
import { useColorScheme, useQuizzes, useTheme } from '@/hooks';
import { clampProgress } from '@/utils';

export function ExploreScreen() {
  const theme = useTheme();
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { visibleCategories, searchQuery, setSearchQuery } = useQuizzes();

  const swatches = [
    { name: 'Primary', hex: theme.primary },
    { name: 'Accent', hex: theme.accent },
    { name: 'Warning', hex: theme.warning },
    { name: 'Danger', hex: theme.danger },
    { name: 'Info', hex: theme.info },
    { name: 'Surface', hex: theme.card },
  ];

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
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          <View style={styles.header}>
            <Text style={[styles.overline, { color: theme.primary }]}>QUIZORA • PHASE 1</Text>
            <Text style={[styles.title, { color: theme.text }]}>Explore & Design System</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Browse quiz tracks and inspect the live UI tokens powering QUIZORA on Android.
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
              placeholder="Search quiz categories..."
              placeholderTextColor={theme.textMuted}
              style={[styles.searchInput, { color: theme.text }]}
              returnKeyType="search"
            />
            {searchQuery.length > 0 ? (
              <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                <SymbolView
                  name={{ ios: 'xmark.circle.fill', android: 'close', web: 'close' }}
                  size={16}
                  tintColor={theme.textMuted}
                />
              </Pressable>
            ) : null}
          </View>

          {/* Categories Catalog */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Topic Tracks</Text>
            <Text style={[styles.countText, { color: theme.textMuted }]}>
              {visibleCategories.length} topics
            </Text>
          </View>

          <View style={styles.list}>
            {visibleCategories.length === 0 ? (
              <SurfaceCard style={styles.emptyCard}>
                <Text style={[styles.emptyTitle, { color: theme.text }]}>
                  No categories match &quot;{searchQuery}&quot;
                </Text>
                <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                  Try searching for Science, Technology, Geography, or Logic.
                </Text>
              </SurfaceCard>
            ) : (
              visibleCategories.map((cat) => {
                const iconBg = isDark ? cat.tintMutedDark : cat.tintMutedLight;
                const progress = clampProgress(cat.completedQuizzes, cat.totalQuizzes);

                return (
                  <SurfaceCard key={cat.id} style={styles.trackCard}>
                    <View style={styles.trackRow}>
                      <View style={[styles.trackIcon, { backgroundColor: iconBg }]}>
                        <SymbolView name={cat.icon} size={22} tintColor={cat.tint} />
                      </View>
                      <View style={styles.trackBody}>
                        <View style={styles.trackHeader}>
                          <Text style={[styles.trackName, { color: theme.text }]}>{cat.name}</Text>
                          <Badge
                            label={`${cat.completedQuizzes}/${cat.totalQuizzes}`}
                            variant="neutral"
                          />
                        </View>
                        <Text style={[styles.trackDescription, { color: theme.textSecondary }]}>
                          {cat.description}
                        </Text>
                        <View style={styles.progressWrap}>
                          <ProgressBar progress={progress} color={cat.tint} />
                        </View>
                      </View>
                    </View>
                  </SurfaceCard>
                );
              })
            )}
          </View>

          {/* Design System Showcase */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Design System</Text>
            <Badge label={isDark ? 'Dark Mode' : 'Light Mode'} variant="primary" />
          </View>

          <SurfaceCard style={styles.designCard}>
            <Text style={[styles.cardHeading, { color: theme.text }]}>Color Tokens</Text>
            <View style={styles.swatchGrid}>
              {swatches.map((swatch) => (
                <View key={swatch.name} style={styles.swatchItem}>
                  <View
                    style={[
                      styles.swatchColor,
                      { backgroundColor: swatch.hex, borderColor: theme.cardBorder },
                    ]}
                  />
                  <Text style={[styles.swatchName, { color: theme.text }]}>{swatch.name}</Text>
                  <Text style={[styles.swatchHex, { color: theme.textMuted }]}>{swatch.hex}</Text>
                </View>
              ))}
            </View>
          </SurfaceCard>

          <SurfaceCard style={styles.designCard}>
            <Text style={[styles.cardHeading, { color: theme.text }]}>Typography & Controls</Text>
            <View style={styles.typeStack}>
              <Text style={[Typography.heading, { color: theme.text }]}>Heading • 20 / 700</Text>
              <Text style={[Typography.title, { color: theme.text }]}>Title • 16 / 600</Text>
              <Text style={[Typography.body, { color: theme.textSecondary }]}>
                Body • 14 / 400 — Designed for crisp readability on Android devices.
              </Text>
              <Text style={[Typography.overline, { color: theme.primary }]}>
                OVERLINE • 11 / 700
              </Text>
            </View>

            <View style={styles.badgeShowcase}>
              <Badge label="Primary" variant="primary" />
              <Badge label="Easy" variant="accent" />
              <Badge label="Medium" variant="warning" />
              <Badge label="Hard" variant="danger" />
              <Badge label="Info" variant="info" />
            </View>

            <View style={styles.buttonShowcase}>
              <Button label="Primary" variant="primary" style={styles.demoBtn} />
              <Button label="Secondary" variant="secondary" style={styles.demoBtn} />
              <Button label="Ghost" variant="ghost" style={styles.demoBtn} />
            </View>
          </SurfaceCard>

          {/* Phase Roadmap */}
          <SurfaceCard style={styles.designCard}>
            <Text style={[styles.cardHeading, { color: theme.text }]}>Project Roadmap</Text>
            <View style={styles.roadmapList}>
              {PHASE_ROADMAP.map((item) => (
                <View
                  key={item.phase}
                  style={[styles.roadmapRow, { borderColor: theme.cardBorder }]}>
                  <View style={styles.roadmapInfo}>
                    <Text style={[styles.roadmapPhase, { color: theme.primary }]}>
                      {item.phase}
                    </Text>
                    <Text style={[styles.roadmapTitle, { color: theme.text }]}>{item.title}</Text>
                  </View>
                  <Badge
                    label={item.status}
                    variant={
                      item.status === 'Active'
                        ? 'accent'
                        : item.status === 'Next'
                          ? 'primary'
                          : 'neutral'
                    }
                  />
                </View>
              ))}
            </View>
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
    paddingHorizontal: Spacing.three,
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.three,
  },
  header: {
    gap: Spacing.one,
  },
  overline: {
    ...Typography.overline,
  },
  title: {
    ...Typography.display,
    fontSize: 26,
    lineHeight: 32,
  },
  subtitle: {
    ...Typography.body,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    minHeight: 46,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
    paddingVertical: Spacing.two,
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
  countText: {
    ...Typography.caption,
  },
  list: {
    gap: Spacing.twoHalf,
  },
  trackCard: {
    padding: Spacing.three,
  },
  trackRow: {
    flexDirection: 'row',
    gap: Spacing.three,
    alignItems: 'flex-start',
  },
  trackIcon: {
    width: 46,
    height: 46,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackBody: {
    flex: 1,
    gap: Spacing.one,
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
  },
  progressWrap: {
    paddingTop: Spacing.one,
  },
  emptyCard: {
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.four,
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
    height: 40,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  swatchName: {
    ...Typography.caption,
    fontWeight: '700',
  },
  swatchHex: {
    ...Typography.caption,
    fontSize: 11,
  },
  typeStack: {
    gap: Spacing.one,
  },
  badgeShowcase: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  buttonShowcase: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  demoBtn: {
    flexGrow: 1,
  },
  roadmapList: {
    gap: Spacing.two,
  },
  roadmapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  roadmapInfo: {
    flex: 1,
    gap: 2,
    paddingRight: Spacing.two,
  },
  roadmapPhase: {
    ...Typography.overline,
  },
  roadmapTitle: {
    ...Typography.bodyMedium,
  },
});
