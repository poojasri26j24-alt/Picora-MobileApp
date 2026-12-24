import type { BadgeVariant } from '@/components/ui/badge';
import type { Difficulty, FeaturedQuiz, QuizCategory } from '@/types';

export function getDifficultyBadgeVariant(difficulty: Difficulty): BadgeVariant {
  if (difficulty === 'Easy') return 'accent';
  if (difficulty === 'Moderate') return 'warning';
  return 'danger';
}

export function filterQuizzesByDifficulty(
  quizzes: FeaturedQuiz[],
  difficulty: 'All' | Difficulty,
): FeaturedQuiz[] {
  if (difficulty === 'All') return quizzes;
  return quizzes.filter((quiz) => quiz.difficulty === difficulty);
}

export function searchCategories(categories: QuizCategory[], query: string): QuizCategory[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return categories;
  return categories.filter(
    (category) =>
      category.name.toLowerCase().includes(normalized) ||
      category.description.toLowerCase().includes(normalized),
  );
}
