import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Badge,
  ConfirmDialog,
  EditProfileModal,
  SectionHeader,
  SurfaceCard,
  ThemeSegmentedControl,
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
import {
  useAppTheme,
  useChallengeStore,
  useLibraryStore,
  useSettingsStore,
  useUserProfile,
} from '@/stores';

type ConfirmAction = 'reset-progress' | 'clear-bookmarks' | null;

export function SettingsScreen() {
  const { colors: theme, isDark } = useAppTheme();
  const { profile, updateProfile } = useUserProfile();
  const { resetProgress } = useChallengeStore();
  const { bookmarkedTopicIds, clearAllBookmarks, resetLibraryProgress } = useLibraryStore();
  const {
    soundEffectsEnabled,
    tactileFeedbackEnabled,
    dailyReminderEnabled,
    streakAlertsEnabled,
    achievementAlertsEnabled,
    setSoundEffectsEnabled,
    setTactileFeedbackEnabled,
    setDailyReminderEnabled,
    setStreakAlertsEnabled,
    setAchievementAlertsEnabled,
  } = useSettingsStore();

  const { horizontalPadding, sectionGap } = useResponsive();
  const insets = useSafeAreaInsets();

  const [editProfileVisible, setEditProfileVisible] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState<ConfirmAction>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleConfirmAction = () => {
    if (pendingConfirm === 'reset-progress') {
      resetProgress();
      resetLibraryProgress();
      setStatusMessage('All quiz progress, points, streak, and completed topics were reset.');
    } else if (pendingConfirm === 'clear-bookmarks') {
      clearAllBookmarks();
      setStatusMessage('All saved bookmarks were cleared.');
    }
    setPendingConfirm(null);
  };

  const bottomPadding =
    (Platform.OS === 'web' ? 96 : insets.bottom + BottomTabInset) + Spacing.four;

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
              accessibilityLabel="Back to Profile"
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/profile'))}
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
              <Text style={[styles.backLabel, { color: theme.text }]}>Profile</Text>
            </Pressable>
            <Badge label="Preferences" variant="primary" />
          </View>

          <View style={styles.header}>
            <Text style={[styles.overline, { color: theme.primary }]}>APP SETTINGS</Text>
            <Text style={[styles.title, { color: theme.text }]}>Settings</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Customize appearance, sound, notifications, profile, and stored data.
            </Text>
          </View>

          {statusMessage ? (
            <SurfaceCard
              style={[
                styles.statusBanner,
                { backgroundColor: theme.accentMuted, borderColor: theme.accent },
              ]}>
              <SymbolView
                name={{
                  ios: 'checkmark.circle.fill',
                  android: 'check_circle',
                  web: 'check_circle',
                }}
                size={18}
                tintColor={theme.accent}
              />
              <Text style={[styles.statusText, { color: theme.text }]}>{statusMessage}</Text>
            </SurfaceCard>
          ) : null}

          {/* 1. Light & Dark Themes */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Appearance"
              subtitle={`Current mode: ${isDark ? 'Dark' : 'Light'}`}
            />
            <SurfaceCard style={styles.groupCard}>
              <ThemeSegmentedControl />
            </SurfaceCard>
          </View>

          {/* 2. Sound Preferences */}
          <View style={styles.sectionBlock}>
            <SectionHeader title="Sound Preferences" subtitle="Audio cues during quizzes" />
            <SurfaceCard style={styles.listCard}>
              <View
                style={[
                  styles.switchRow,
                  { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: theme.cardBorder },
                ]}>
                <View style={[styles.rowIcon, { backgroundColor: theme.primaryMuted }]}>
                  <SymbolView
                    name={{ ios: 'speaker.wave.2.fill', android: 'volume_up', web: 'volume_up' }}
                    size={18}
                    tintColor={theme.primary}
                  />
                </View>
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: theme.text }]}>Sound Effects</Text>
                  <Text style={[styles.rowSub, { color: theme.textMuted }]}>
                    Play chimes for answers and challenge completion
                  </Text>
                </View>
                <Switch
                  value={soundEffectsEnabled}
                  onValueChange={setSoundEffectsEnabled}
                  trackColor={{ false: theme.cardBorder, true: theme.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.switchRow}>
                <View style={[styles.rowIcon, { backgroundColor: theme.infoMuted }]}>
                  <SymbolView
                    name={{ ios: 'waveform', android: 'settings', web: 'settings' }}
                    size={18}
                    tintColor={theme.info}
                  />
                </View>
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: theme.text }]}>Tactile Feedback</Text>
                  <Text style={[styles.rowSub, { color: theme.textMuted }]}>
                    Subtle vibration when selecting quiz options
                  </Text>
                </View>
                <Switch
                  value={tactileFeedbackEnabled}
                  onValueChange={setTactileFeedbackEnabled}
                  trackColor={{ false: theme.cardBorder, true: theme.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </SurfaceCard>
          </View>

          {/* 3. Notification Preferences */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Notification Preferences"
              subtitle="Control reminders and streak alerts"
            />
            <SurfaceCard style={styles.listCard}>
              <View
                style={[
                  styles.switchRow,
                  { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: theme.cardBorder },
                ]}>
                <View style={[styles.rowIcon, { backgroundColor: theme.warningMuted }]}>
                  <SymbolView
                    name={{ ios: 'bell.fill', android: 'notifications', web: 'notifications' }}
                    size={18}
                    tintColor={theme.warning}
                  />
                </View>
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: theme.text }]}>
                    Daily Quiz Reminder
                  </Text>
                  <Text style={[styles.rowSub, { color: theme.textMuted }]}>
                    Gentle daily nudge for the Cultural Challenge
                  </Text>
                </View>
                <Switch
                  value={dailyReminderEnabled}
                  onValueChange={setDailyReminderEnabled}
                  trackColor={{ false: theme.cardBorder, true: theme.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View
                style={[
                  styles.switchRow,
                  { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: theme.cardBorder },
                ]}>
                <View style={[styles.rowIcon, { backgroundColor: theme.dangerMuted }]}>
                  <SymbolView
                    name={{
                      ios: 'flame.fill',
                      android: 'local_fire_department',
                      web: 'local_fire_department',
                    }}
                    size={18}
                    tintColor={theme.danger}
                  />
                </View>
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: theme.text }]}>Streak Alerts</Text>
                  <Text style={[styles.rowSub, { color: theme.textMuted }]}>
                    Alert before your learning streak resets
                  </Text>
                </View>
                <Switch
                  value={streakAlertsEnabled}
                  onValueChange={setStreakAlertsEnabled}
                  trackColor={{ false: theme.cardBorder, true: theme.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.switchRow}>
                <View style={[styles.rowIcon, { backgroundColor: theme.accentMuted }]}>
                  <SymbolView
                    name={{ ios: 'trophy.fill', android: 'emoji_events', web: 'emoji_events' }}
                    size={18}
                    tintColor={theme.accent}
                  />
                </View>
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: theme.text }]}>
                    Achievement Badges
                  </Text>
                  <Text style={[styles.rowSub, { color: theme.textMuted }]}>
                    Notify when new milestones are unlocked
                  </Text>
                </View>
                <Switch
                  value={achievementAlertsEnabled}
                  onValueChange={setAchievementAlertsEnabled}
                  trackColor={{ false: theme.cardBorder, true: theme.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </SurfaceCard>
          </View>

          {/* 4. Profile Editing */}
          <View style={styles.sectionBlock}>
            <SectionHeader title="Account" subtitle="Update your display name, email, and avatar" />
            <SurfaceCard style={styles.listCard}>
              <Pressable
                onPress={() => setEditProfileVisible(true)}
                style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}>
                <View style={[styles.avatarBadge, { backgroundColor: profile.avatarColor }]}>
                  <Text style={styles.avatarInitials}>{profile.initials}</Text>
                </View>
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: theme.text }]}>Edit Profile</Text>
                  <Text style={[styles.rowSub, { color: theme.textMuted }]} numberOfLines={1}>
                    {profile.displayName} • {profile.email}
                  </Text>
                </View>
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  size={18}
                  tintColor={theme.textMuted}
                />
              </Pressable>
            </SurfaceCard>
          </View>

          {/* 5. Data & Reset Actions */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Data & Reset"
              subtitle="Manage saved bookmarks and quiz progress"
            />
            <SurfaceCard style={styles.listCard}>
              <Pressable
                onPress={() => setPendingConfirm('clear-bookmarks')}
                style={({ pressed }) => [
                  styles.actionRow,
                  { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: theme.cardBorder },
                  pressed && styles.pressed,
                ]}>
                <View style={[styles.rowIcon, { backgroundColor: theme.warningMuted }]}>
                  <SymbolView
                    name={{ ios: 'bookmark.slash', android: 'delete_sweep', web: 'delete_sweep' }}
                    size={18}
                    tintColor={theme.warning}
                  />
                </View>
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: theme.text }]}>Clear Bookmarks</Text>
                  <Text style={[styles.rowSub, { color: theme.textMuted }]}>
                    {bookmarkedTopicIds.length} saved{' '}
                    {bookmarkedTopicIds.length === 1 ? 'topic' : 'topics'}
                  </Text>
                </View>
                <Badge label="Clear" variant="warning" />
              </Pressable>

              <Pressable
                onPress={() => setPendingConfirm('reset-progress')}
                style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}>
                <View style={[styles.rowIcon, { backgroundColor: theme.dangerMuted }]}>
                  <SymbolView
                    name={{
                      ios: 'arrow.counterclockwise',
                      android: 'restart_alt',
                      web: 'restart_alt',
                    }}
                    size={18}
                    tintColor={theme.danger}
                  />
                </View>
                <View style={styles.rowText}>
                  <Text style={[styles.rowTitle, { color: theme.danger }]}>Reset Progress</Text>
                  <Text style={[styles.rowSub, { color: theme.textMuted }]}>
                    Clear quiz history, points, streak, and completed topics
                  </Text>
                </View>
                <Badge label="Reset" variant="danger" />
              </Pressable>
            </SurfaceCard>
          </View>

          {/* 6. About QUIZORA */}
          <View style={styles.sectionBlock}>
            <SectionHeader title={`About ${APP_NAME}`} />
            <SurfaceCard variant="elevated" style={styles.aboutCard}>
              <View style={styles.aboutHeader}>
                <View style={[styles.rowIcon, { backgroundColor: theme.primaryMuted }]}>
                  <SymbolView
                    name={{ ios: 'info.circle.fill', android: 'info', web: 'info' }}
                    size={20}
                    tintColor={theme.primary}
                  />
                </View>
                <View style={styles.rowText}>
                  <Text style={[styles.aboutName, { color: theme.text }]}>
                    {APP_NAME} v{APP_VERSION}
                  </Text>
                  <Text style={[styles.aboutTagline, { color: theme.primary }]}>
                    {APP_TAGLINE}
                  </Text>
                </View>
              </View>
              <Text style={[styles.aboutDescription, { color: theme.textSecondary }]}>
                QUIZORA is an interactive cultural learning and quiz application built with React
                Native, Expo, and TypeScript—celebrating Indian, Tamil, and global heritage.
              </Text>
              <View style={styles.aboutMetaRow}>
                <Badge label="com.quizora.app" variant="neutral" />
                <Badge label="Expo SDK 58" variant="neutral" />
              </View>
            </SurfaceCard>
          </View>
        </View>
      </ScrollView>

      <EditProfileModal
        visible={editProfileVisible}
        profile={profile}
        onClose={() => setEditProfileVisible(false)}
        onSave={updateProfile}
      />

      <ConfirmDialog
        visible={pendingConfirm !== null}
        title={
          pendingConfirm === 'reset-progress' ? 'Reset All Progress?' : 'Clear All Bookmarks?'
        }
        message={
          pendingConfirm === 'reset-progress'
            ? 'This will clear your quiz history, points, streak, challenge completions, and completed lessons. This action cannot be undone.'
            : 'This will remove all saved bookmark topics from your library. You can bookmark topics again anytime.'
        }
        confirmLabel={
          pendingConfirm === 'reset-progress' ? 'Reset Progress' : 'Clear Bookmarks'
        }
        destructive={pendingConfirm === 'reset-progress'}
        onCancel={() => setPendingConfirm(null)}
        onConfirm={handleConfirmAction}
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
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.three,
  },
  statusText: {
    ...Typography.caption,
    fontWeight: '600',
    flex: 1,
  },
  sectionBlock: {
    gap: Spacing.twoHalf,
  },
  groupCard: {
    padding: Spacing.three,
  },
  listCard: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.threeHalf,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
  },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBadge: {
    width: 38,
    height: 38,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    ...Typography.title,
  },
  rowSub: {
    ...Typography.caption,
  },
  aboutCard: {
    gap: Spacing.twoHalf,
    padding: Spacing.threeHalf,
  },
  aboutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  aboutName: {
    ...Typography.title,
    fontWeight: '700',
  },
  aboutTagline: {
    ...Typography.caption,
    fontWeight: '600',
  },
  aboutDescription: {
    ...Typography.body,
    fontSize: 13.5,
    lineHeight: 20,
  },
  aboutMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  pressed: {
    opacity: 0.8,
  },
});
