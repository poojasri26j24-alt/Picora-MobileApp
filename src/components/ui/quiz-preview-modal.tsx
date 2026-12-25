import { SymbolView } from 'expo-symbols';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Radius, Spacing, Typography } from '@/constants';
import { useTheme } from '@/hooks/use-theme';
import type { FeaturedQuiz } from '@/types';
import { formatMinutes, formatXp, getDifficultyBadgeVariant } from '@/utils';

export type QuizPreviewModalProps = {
  quiz: FeaturedQuiz | null;
  onClose: () => void;
  onStart?: (quiz: FeaturedQuiz) => void;
};

export function QuizPreviewModal({ quiz, onClose, onStart }: QuizPreviewModalProps) {
  const theme = useTheme();

  return (
    <Modal visible={quiz !== null} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            { backgroundColor: theme.card, borderColor: theme.cardBorder },
          ]}
          onPress={(event) => event.stopPropagation()}>
          {quiz ? (
            <>
              <View style={styles.topRow}>
                <View style={styles.badges}>
                  <Badge label={quiz.categoryName} variant="primary" />
                  <Badge
                    label={quiz.difficulty}
                    variant={getDifficultyBadgeVariant(quiz.difficulty)}
                  />
                </View>
                <Pressable
                  accessibilityLabel="Close quiz preview"
                  hitSlop={10}
                  onPress={onClose}
                  style={[styles.closeButton, { backgroundColor: theme.backgroundElement }]}>
                  <SymbolView
                    name={{ ios: 'xmark', android: 'close', web: 'close' }}
                    size={16}
                    tintColor={theme.textSecondary}
                  />
                </Pressable>
              </View>

              <Text style={[styles.title, { color: theme.text }]}>{quiz.title}</Text>
              <Text style={[styles.description, { color: theme.textSecondary }]}>
                {quiz.description}
              </Text>

              <View
                style={[
                  styles.statsRow,
                  { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder },
                ]}>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: theme.text }]}>
                    {quiz.questionCount}
                  </Text>
                  <Text style={[styles.statLabel, { color: theme.textMuted }]}>Questions</Text>
                </View>
                <View style={[styles.divider, { backgroundColor: theme.cardBorder }]} />
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: theme.text }]}>
                    {formatMinutes(quiz.durationMinutes)}
                  </Text>
                  <Text style={[styles.statLabel, { color: theme.textMuted }]}>Est. Time</Text>
                </View>
                <View style={[styles.divider, { backgroundColor: theme.cardBorder }]} />
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: theme.primary }]}>
                    {formatXp(quiz.xpReward)}
                  </Text>
                  <Text style={[styles.statLabel, { color: theme.textMuted }]}>Reward</Text>
                </View>
              </View>

              <View style={[styles.notice, { backgroundColor: theme.primaryMuted }]}>
                <SymbolView
                  name={{ ios: 'shuffle', android: 'shuffle', web: 'shuffle' }}
                  size={16}
                  tintColor={theme.primary}
                />
                <Text style={[styles.noticeText, { color: theme.primary }]}>
                  Questions are randomized with no repetition within an attempt.
                </Text>
              </View>

              {onStart ? (
                <Button
                  label="Start Interactive Quiz"
                  icon={{ ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }}
                  fullWidth
                  onPress={() => {
                    const selected = quiz;
                    onClose();
                    setTimeout(() => onStart(selected), 60);
                  }}
                />
              ) : (
                <Button label="Got it" fullWidth onPress={onClose} />
              )}
            </>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 12, 24, 0.58)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.four,
  },
  sheet: {
    width: '100%',
    maxWidth: 420,
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  badges: {
    flexDirection: 'row',
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...Typography.heading,
  },
  description: {
    ...Typography.body,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingVertical: Spacing.twoHalf,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.half,
  },
  statValue: {
    ...Typography.title,
    fontWeight: '700',
  },
  statLabel: {
    ...Typography.caption,
  },
  divider: {
    width: 1,
    height: 28,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: Radius.md,
    padding: Spacing.twoHalf,
  },
  noticeText: {
    ...Typography.caption,
    flex: 1,
    fontWeight: '600',
  },
});
