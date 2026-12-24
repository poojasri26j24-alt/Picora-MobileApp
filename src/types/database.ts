import type { FeaturedQuiz, QuizCategory, UserStats } from '@/types/quiz';

export type QuizAttemptRecord = {
  id: string;
  quizId: string;
  score: number;
  totalQuestions: number;
  xpEarned: number;
  completedAt: string;
};

export type LocalDatabaseSnapshot = {
  categories: QuizCategory[];
  quizzes: FeaturedQuiz[];
  dailyChallenge: FeaturedQuiz;
  userStats: UserStats;
  attempts: QuizAttemptRecord[];
};

export interface QuizDatabaseClient {
  getCategories(): Promise<QuizCategory[]>;
  getFeaturedQuizzes(): Promise<FeaturedQuiz[]>;
  getDailyChallenge(): Promise<FeaturedQuiz>;
  getUserStats(): Promise<UserStats>;
  getAttempts(): Promise<QuizAttemptRecord[]>;
  recordAttempt(attempt: Omit<QuizAttemptRecord, 'id' | 'completedAt'>): Promise<QuizAttemptRecord>;
}
