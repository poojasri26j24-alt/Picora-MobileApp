import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { SurfaceCard } from '@/components/ui/card';
import { Radius, Spacing, Typography } from '@/constants';
import { learningService } from '@/services';
import { useAppTheme } from '@/stores';
import type { LearningTopic } from '@/types';

export type TopicCardProps = {
  topic: LearningTopic;
  bookmarked: boolean;
  completed?: boolean;
  onPress: () => void;
  onToggleBookmark: () => void;
  compact?: boolean;
};

export function TopicCard({
  topic,
  bookmarked,
  completed = false,
  onPress,
  onToggleBookmark,
  compact = false,
}: TopicCardProps) {
  const { colors: theme, isDark } = useAppTheme();
  const category = learningService.getCategoryById(topic.categoryId);
  const accent = category?.tint ?? theme.primary;
  const mutedBg = category
    ? isDark
      ? category.tintMutedDark
      : category.tintMutedLight
    : theme.primaryMuted;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
      <SurfaceCard style={[styles.card, compact && styles.compactCard]}>
        <View style={styles.topRow}>
          <View style={styles.badges}>
            <View style={[styles.categoryPill, { backgroundColor: mutedBg }]}>
              <Text style={[styles.categoryText, { color: accent }]} numberOfLines={1}>
                {category?.name ?? 'Culture'}
              </Text>
            </View>
            {completed ? <Badge label="Completed" variant="accent" /> : null}
            {!compact && !completed ? <Badge label={topic.level} variant="neutral" /> : null}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              bookmarked ? `Remove ${topic.title} from bookmarks` : `Save ${topic.title}`
            }
            hitSlop={10}
            onPress={(event) => {
              event.stopPropagation();
              onToggleBookmark();
            }}
            style={({ pressed }) => [
              styles.bookmarkButton,
              {
                backgroundColor: bookmarked ? theme.primaryMuted : theme.backgroundElement,
              },
              pressed && styles.pressed,
            ]}>
            <SymbolView
              name={
                bookmarked
                  ? { ios: 'bookmark.fill', android: 'bookmark_added', web: 'bookmark_added' }
                  : { ios: 'bookmark', android: 'bookmark_add', web: 'bookmark_add' }
              }
              size={18}
              tintColor={bookmarked ? theme.primary : theme.textMuted}
            />
          </Pressable>
        </View>

        <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
          {topic.title}
        </Text>

        {!compact ? (
          <Text style={[styles.excerpt, { color: theme.textSecondary }]} numberOfLines={2}>
            {topic.introduction}
          </Text>
        ) : null}

        <View style={styles.footer}>
          <Text style={[styles.meta, { color: theme.textMuted }]}>
            {topic.readingMinutes} min read • {topic.importantFacts.length} facts
          </Text>
          <Text style={[styles.readLink, { color: accent }]}>Read →</Text>
        </View>
      </SurfaceCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.two,
    padding: Spacing.threeHalf,
  },
  compactCard: {
    padding: Spacing.three,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.oneHalf,
    flex: 1,
    flexWrap: 'wrap',
  },
  categoryPill: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: Radius.pill,
  },
  categoryText: {
    ...Typography.caption,
    fontSize: 11.5,
    fontWeight: '700',
  },
  bookmarkButton: {
    width: 34,
    height: 34,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...Typography.title,
    lineHeight: 22,
  },
  excerpt: {
    ...Typography.body,
    fontSize: 13.5,
    lineHeight: 19,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 2,
  },
  meta: {
    ...Typography.caption,
  },
  readLink: {
    ...Typography.caption,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.99 }],
  },
});
