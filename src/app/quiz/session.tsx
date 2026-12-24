import { useLocalSearchParams } from 'expo-router';

import { QuizSessionScreen } from '@/screens';
import type { Difficulty } from '@/types';

export default function QuizSessionRoute() {
  const { categoryId, topicId, difficulty, questionCount, title } = useLocalSearchParams<{
    categoryId?: string;
    topicId?: string;
    difficulty?: string;
    questionCount?: string;
    title?: string;
  }>();

  const parsedDifficulty: Difficulty =
    difficulty === 'Easy' || difficulty === 'Moderate' || difficulty === 'Hard'
      ? difficulty
      : 'Moderate';

  const parsedCount = Number(questionCount);
  const validCount =
    Number.isFinite(parsedCount) && parsedCount > 0 ? Math.min(30, parsedCount) : 10;

  return (
    <QuizSessionScreen
      categoryId={categoryId ?? 'all'}
      topicId={topicId ?? 'all'}
      difficulty={parsedDifficulty}
      questionCount={validCount}
      title={title}
    />
  );
}
