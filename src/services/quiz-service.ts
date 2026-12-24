import {
  LEARNING_TOPICS,
  QUIZ_CATEGORIES,
  QUIZ_QUESTION_COUNT_OPTIONS,
  TOPIC_QUESTION_AVAILABILITY,
} from '@/data';
import { quizDatabase } from '@/database';
import type {
  Difficulty,
  FeaturedQuiz,
  QuizCategory,
  QuizConfigSelection,
  QuizQuestionCount,
} from '@/types';
import { filterQuizzesByDifficulty, searchCategories } from '@/utils';

const XP_PER_QUESTION: Record<Difficulty, number> = {
  Easy: 8,
  Moderate: 12,
  Hard: 18,
};

export type QuestionCountOption = {
  count: QuizQuestionCount;
  available: boolean;
  maxAvailable: number;
};

export const quizService = {
  getCategories(): Promise<QuizCategory[]> {
    return quizDatabase.getCategories();
  },

  async getCategoriesByQuery(query: string): Promise<QuizCategory[]> {
    const categories = await quizDatabase.getCategories();
    return searchCategories(categories, query);
  },

  getFeaturedQuizzes(): Promise<FeaturedQuiz[]> {
    return quizDatabase.getFeaturedQuizzes();
  },

  async getQuizzesByDifficulty(difficulty: 'All' | Difficulty): Promise<FeaturedQuiz[]> {
    const quizzes = await quizDatabase.getFeaturedQuizzes();
    return filterQuizzesByDifficulty(quizzes, difficulty);
  },

  getDailyChallenge(): Promise<FeaturedQuiz> {
    return quizDatabase.getDailyChallenge();
  },

  getAvailableQuestionCount(
    categoryId: string,
    topicId: string,
    difficulty: Difficulty,
  ): number {
    if (topicId !== 'all') {
      return TOPIC_QUESTION_AVAILABILITY[topicId]?.[difficulty] ?? 0;
    }

    const relevantTopics =
      categoryId === 'all'
        ? LEARNING_TOPICS
        : LEARNING_TOPICS.filter((topic) => topic.categoryId === categoryId);

    return relevantTopics.reduce(
      (total, topic) => total + (TOPIC_QUESTION_AVAILABILITY[topic.id]?.[difficulty] ?? 0),
      0,
    );
  },

  getQuestionCountOptions(
    categoryId: string,
    topicId: string,
    difficulty: Difficulty,
  ): QuestionCountOption[] {
    const maxAvailable = quizService.getAvailableQuestionCount(
      categoryId,
      topicId,
      difficulty,
    );

    return QUIZ_QUESTION_COUNT_OPTIONS.map((count) => ({
      count,
      available: maxAvailable >= count,
      maxAvailable,
    }));
  },

  resolveValidQuestionCount(
    preferred: QuizQuestionCount,
    categoryId: string,
    topicId: string,
    difficulty: Difficulty,
  ): QuizQuestionCount {
    const maxAvailable = quizService.getAvailableQuestionCount(
      categoryId,
      topicId,
      difficulty,
    );
    if (maxAvailable >= preferred) return preferred;
    if (maxAvailable >= 20) return 20;
    return 10;
  },

  buildConfiguredQuiz(selection: QuizConfigSelection): FeaturedQuiz {
    const category = QUIZ_CATEGORIES.find((cat) => cat.id === selection.categoryId);
    const topic = LEARNING_TOPICS.find((item) => item.id === selection.topicId);

    const categoryLabel = category?.name ?? 'All Categories';
    const title = topic
      ? topic.title
      : category
        ? `${category.name} Quiz`
        : 'Mixed Cultural Quiz';
    const description = topic
      ? `Targeted ${selection.difficulty.toLowerCase()} quiz focused on ${topic.title}.`
      : category
        ? `${selection.questionCount} curated ${selection.difficulty.toLowerCase()} questions drawn across ${category.name}.`
        : `${selection.questionCount} curated ${selection.difficulty.toLowerCase()} questions blending all 10 cultural categories.`;

    const secondsPerQuestion =
      selection.difficulty === 'Hard' ? 40 : selection.difficulty === 'Moderate' ? 32 : 25;
    const durationMinutes = Math.max(
      4,
      Math.round((selection.questionCount * secondsPerQuestion) / 60),
    );
    const xpReward = selection.questionCount * XP_PER_QUESTION[selection.difficulty];

    return {
      id: `custom-${selection.categoryId}-${selection.topicId}-${selection.difficulty}-${selection.questionCount}`,
      title,
      categoryId: selection.categoryId,
      categoryName: categoryLabel,
      description,
      difficulty: selection.difficulty,
      questionCount: selection.questionCount,
      durationMinutes,
      xpReward,
    };
  },
};
