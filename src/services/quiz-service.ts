import { quizDatabase } from '@/database';
import type { Difficulty, FeaturedQuiz, QuizCategory } from '@/types';
import { filterQuizzesByDifficulty, searchCategories } from '@/utils';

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
};
