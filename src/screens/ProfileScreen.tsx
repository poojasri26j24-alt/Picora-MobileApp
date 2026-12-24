import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Badge,
  Button,
  EditProfileModal,
  SectionHeader,
  SurfaceCard,
  ThemeSegmentedControl,
  TopicCard,
} from '@/components';
import {
  APP_NAME,
  APP_TAGLINE,
  APP_VERSION,
  BottomTabInset,
  MaxContentWidth,
  Radius,
  Spacing,
  Typography,
} from '@/constants';
import { useResponsive } from '@/hooks';
import { learningService } from '@/services';
import {
  useAppTheme,
  useChallengeStore,
  useLibraryStore,
  useUserProfile,
} from '@/stores';
import type { LearningTopic } from '@/types';
import { formatNumber } from '@/utils';

type ProfileLibraryTab = 'bookmarks' | 'history' | 'liked';

export function ProfileScreen() {
  const { colors: theme, isDark } = useAppTheme();
  const { profile, updateProfile } = useUserProfile();
  const { totalPoints, totalQuizzesTaken, achievements } = useChallengeStore();
  const {
    bookmarkedTopicIds,
    recentlyViewedIds,
    completedTopicIds,
    likedTopicIds,
    isBookmarked,
    isCompleted,
    toggleBookmark,
    recordRecentlyViewed,
  } = useLibraryStore();
  const { horizontalPadding, sectionGap } = useResponsive();
  const insets = useSafeAreaInsets();

  const [editVisible, setEditVisible] = useState(false);
  const [libraryTab, setLibraryTab] = useState<ProfileLibraryTab>('bookmarks');

  const unlockedAchievements = useMemo(
    () => achievements.filter((item) => item.unlocked),
    [achievements],
  );

  const bookmarkedTopics = useMemo(
    () => learningService.getTopicsByIds(bookmarkedTopicIds),
    [bookmarkedTopicIds],
  );
  const likedTopics = useMemo(
    () => learningService.getTopicsByIds(likedTopicIds),
    [likedTopicIds],
  );
  const historyTopics = useMemo(() => {
    const mergedIds = Array.from(new Set([...recentlyViewedIds, ...completedTopicIds]));
    return learningService.getTopicsByIds(mergedIds);
  }, [completedTopicIds, recentlyViewedIds]);

  const activeTopics =
    libraryTab === 'bookmarks'
      ? bookmarkedTopics
      : libraryTab === 'history'
        ? historyTopics
        : likedTopics;

  const openTopic = (topic: LearningTopic) => {
    recordRecentlyViewed(topic.id);
    router.push({
      pathname: '/learn/topic/[topicId]',
      params: { topicId: topic.id },
    });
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
        showsVerticalScrollIndicator={false}>
        <View style={[styles.inner, { gap: sectionGap }]}>
          <View style={styles.headerRow}>
            <View style={styles.header}>
              <Text style={[styles.overline, { color: theme.primary }]}>ACCOUNT & LIBRARY</Text>
              <Text style={[styles.title, { color: theme.text }]}>Profile</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open settings"
              onPress={() => router.push('/profile/settings')}
              style={({ pressed }) => [
                styles.settingsButton,
                { backgroundColor: theme.card, borderColor: theme.cardBorder },
                pressed && styles.pressed,
              ]}>
              <SymbolView
                name={{ ios: 'gearshape.fill', android: 'settings', web: 'settings' }}
                size={20}
                tintColor={theme.text}
              />
            </Pressable>
          </View>

          {/* Identity & Edit Profile Card */}
          <SurfaceCard variant="elevated" style={styles.profileCard}>
            <View style={styles.profileTopRow}>
              <View
                style={[
                  styles.avatar,
                  { backgroundColor: profile.avatarColor },
                ]}>
                <Text style={styles.avatarText}>{profile.initials}</Text>
              </View>
              <View style={styles.profileBody}>
                <Text style={[styles.displayName, { color: theme.text }]} numberOfLines={1}>
                  {profile.displayName}
                </Text>
                <View style={styles.emailRow}>
                  <SymbolView
                    name={{ ios: 'envelope.fill', android: 'mail', web: 'mail' }}
                    size={14}
                    tintColor={theme.textMuted}
                  />
                  <Text style={[styles.emailText, { color: theme.textSecondary }]} numberOfLines={1}>
                    {profile.email}
                  </Text>
                </View>
              </View>
            </View>

            <View
              style={[
                styles.statsStrip,
                { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder },
              ]}>
              <View style={styles.statCell}>
                <Text style={[styles.statValue, { color: theme.primary }]}>
                  {formatNumber(totalPoints)}
                </Text>
                <Text style={[styles.statLabel, { color: theme.textMuted }]}>Total Points</Text>
              </View>
              <View style={[styles.divider, { backgroundColor: theme.cardBorder }]} />
              <View style={styles.statCell}>
                <Text style={[styles.statValue, { color: theme.text }]}>
                  {formatNumber(totalQuizzesTaken)}
                </Text>
                <Text style={[styles.statLabel, { color: theme.textMuted }]}>Quizzes</Text>
              </View>
              <View style={[styles.divider, { backgroundColor: theme.cardBorder }]} />
              <View style={styles.statCell}>
                <Text style={[styles.statValue, { color: theme.accent }]}>
                  {unlockedAchievements.length}/{achievements.length}
                </Text>
                <Text style={[styles.statLabel, { color: theme.textMuted }]}>Achievements</Text>
              </View>
            </View>

            <Button
              label="Edit Profile"
              variant="secondary"
              icon={{ ios: 'pencil', android: 'edit', web: 'edit' }}
              onPress={() => setEditVisible(true)}
              fullWidth
            />
          </SurfaceCard>

          {/* Achievements */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Achievements"
              subtitle={`${unlockedAchievements.length} badges unlocked`}
              actionLabel="Progress"
              onActionPress={() => router.push('/progress')}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.achievementsRow}>
              {achievements.map((item) => (
                <SurfaceCard key={item.id} style={styles.achievementPillCard}>
                  <View
                    style={[
                      styles.achievementIcon,
                      {
                        backgroundColor: item.unlocked
                          ? theme[item.mutedKey]
                          : theme.backgroundElement,
                      },
                    ]}>
                    <SymbolView
                      name={item.icon}
                      size={18}
                      tintColor={item.unlocked ? theme[item.tintKey] : theme.textMuted}
                    />
                  </View>
                  <Text style={[styles.achievementTitle, { color: theme.text }]} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Badge
                    label={item.unlocked ? 'Unlocked' : item.progressLabel}
                    variant={item.unlocked ? 'accent' : 'neutral'}
                  />
                </SurfaceCard>
              ))}
            </ScrollView>
          </View>

          {/* Personal Library: Bookmarks & Saved / Learning History / Liked */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="My Library"
              subtitle={`${bookmarkedTopics.length} saved • ${historyTopics.length} history • ${likedTopics.length} liked`}
            />

            <View
              style={[
                styles.segmentTrack,
                { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder },
              ]}>
              {(
                [
                  {
                    key: 'bookmarks',
                    label: `Saved (${bookmarkedTopics.length})`,
                    icon: { ios: 'bookmark.fill', android: 'bookmark', web: 'bookmark' },
                  },
                  {
                    key: 'history',
                    label: `History (${historyTopics.length})`,
                    icon: { ios: 'clock.fill', android: 'history', web: 'history' },
                  },
                  {
                    key: 'liked',
                    label: `Liked (${likedTopics.length})`,
                    icon: { ios: 'heart.fill', android: 'favorite', web: 'favorite' },
                  },
                ] as const
              ).map((tab) => {
                const active = libraryTab === tab.key;
                return (
                  <Pressable
                    key={tab.key}
                    onPress={() => setLibraryTab(tab.key)}
                    style={[
                      styles.segmentItem,
                      active && {
                        backgroundColor: theme.card,
                        borderColor: theme.cardBorder,
                        borderWidth: 1,
                      },
                    ]}>
                    <SymbolView
                      name={tab.icon}
                      size={14}
                      tintColor={active ? theme.primary : theme.textMuted}
                    />
                    <Text
                      style={[
                        styles.segmentLabel,
                        { color: active ? theme.text : theme.textSecondary },
                      ]}
                      numberOfLines={1}>
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {activeTopics.length === 0 ? (
              <SurfaceCard style={styles.emptyCard}>
                <Text style={[styles.emptyTitle, { color: theme.text }]}>
                  {libraryTab === 'bookmarks'
                    ? 'No bookmarked topics yet'
                    : libraryTab === 'history'
                      ? 'No learning history yet'
                      : 'No liked topics yet'}
                </Text>
                <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                  Explore lessons in Learn to bookmark, like, and build your learning history.
                </Text>
                <Button
                  label="Browse Learn"
                  variant="primary"
                  onPress={() => router.push('/learn')}
                />
              </SurfaceCard>
            ) : (
              <View style={styles.libraryList}>
                {activeTopics.map((topic) => (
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

          {/* Appearance */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Appearance"
              subtitle={`Active theme: ${isDark ? 'Dark' : 'Light'}`}
            />
            <SurfaceCard style={styles.cardGroup}>
              <ThemeSegmentedControl />
            </SurfaceCard>
          </View>

          {/* About Footer */}
          <SurfaceCard variant="tinted" style={styles.aboutCard}>
            <Text style={[styles.aboutTitle, { color: theme.text }]}>
              {APP_NAME} v{APP_VERSION}
            </Text>
            <Text style={[styles.aboutTagline, { color: theme.textMuted }]}>{APP_TAGLINE}</Text>
          </SurfaceCard>
        </View>
      </ScrollView>

      <EditProfileModal
        visible={editVisible}
        profile={profile}
        onClose={() => setEditVisible(false)}
        onSave={updateProfile}
      />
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  header: {
    gap: Spacing.oneHalf,
  },
  settingsButton: {
    width: 42,
    height: 42,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
  overline: {
    ...Typography.overline,
  },
  title: {
    ...Typography.display,
  },
  profileCard: {
    gap: Spacing.threeHalf,
    padding: Spacing.four,
  },
  profileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.threeHalf,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  profileBody: {
    flex: 1,
    gap: Spacing.one,
  },
  displayName: {
    ...Typography.heading,
    fontSize: 21,
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  emailText: {
    ...Typography.caption,
    flexShrink: 1,
  },
  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingVertical: Spacing.twoHalf,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    ...Typography.title,
    fontWeight: '700',
  },
  statLabel: {
    ...Typography.caption,
    fontSize: 11.5,
  },
  divider: {
    width: 1,
    height: 28,
  },
  sectionBlock: {
    gap: Spacing.twoHalf,
  },
  achievementsRow: {
    gap: Spacing.two,
    paddingRight: Spacing.two,
  },
  achievementPillCard: {
    width: 154,
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.three,
  },
  achievementIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementTitle: {
    ...Typography.bodyMedium,
    fontSize: 13.5,
    textAlign: 'center',
  },
  segmentTrack: {
    flexDirection: 'row',
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.one,
    gap: Spacing.one,
  },
  segmentItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.one,
    borderRadius: Radius.sm,
    minHeight: 40,
  },
  segmentLabel: {
    ...Typography.caption,
    fontSize: 11.5,
    fontWeight: '700',
  },
  libraryList: {
    gap: Spacing.twoHalf,
  },
  emptyCard: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.four,
  },
  emptyTitle: {
    ...Typography.title,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...Typography.body,
    textAlign: 'center',
  },
  cardGroup: {
    padding: Spacing.three,
  },
  aboutCard: {
    alignItems: 'center',
    gap: Spacing.half,
    paddingVertical: Spacing.three,
  },
  aboutTitle: {
    ...Typography.bodyMedium,
  },
  aboutTagline: {
    ...Typography.caption,
  },
});
