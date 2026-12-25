import { useLocalSearchParams } from 'expo-router';

import { QuizSessionScreen } from '@/screens';
import type { Difficulty } from '@/types';

export default function QuizSessionRoute() {
  const {
    categoryId,
    topicId,
    difficulty,
    questionCount,
    title,
    challengeId,
    timeLimitSeconds,
    rewardXp,
  } = useLocalSearchParams<{
    categoryId?: string;
    topicId?: string;
    difficulty?: string;
    questionCount?: string;
    title?: string;
    challengeId?: string;
    timeLimitSeconds?: string;
    rewardXp?: string;
  }>();

  const parsedDifficulty: Difficulty =
    difficulty === 'Easy' || difficulty === 'Moderate' || difficulty === 'Hard'
      ? difficulty
      : 'Moderate';

  const parsedCount = Number(questionCount);
  const validCount =
    Number.isFinite(parsedCount) && parsedCount > 0 ? Math.min(30, parsedCount) : 10;

  const parsedTimeLimit = Number(timeLimitSeconds);
  const validTimeLimit =
    Number.isFinite(parsedTimeLimit) && parsedTimeLimit > 0 ? parsedTimeLimit : undefined;

  const parsedReward = Number(rewardXp);
  const validReward =
    Number.isFinite(parsedReward) && parsedReward > 0 ? parsedReward : undefined;

  const sessionKey = `${categoryId ?? 'all'}-${topicId ?? 'all'}-${parsedDifficulty}-${validCount}-${challengeId ?? 'std'}`;

  return (
    <QuizSessionScreen
      key={sessionKey}
      categoryId={categoryId ?? 'all'}
      topicId={topicId ?? 'all'}
      difficulty={parsedDifficulty}
      questionCount={validCount}
      title={title}
      challengeId={challengeId}
      timeLimitSeconds={validTimeLimit}
      rewardXp={validReward}
    />
  );
}
