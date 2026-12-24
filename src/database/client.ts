import { DAILY_CHALLENGE, FEATURED_QUIZZES, QUIZ_CATEGORIES, USER_STATS } from '@/data';
import type {
  FeaturedQuiz,
  QuizAttemptRecord,
  QuizCategory,
  QuizDatabaseClient,
  UserStats,
} from '@/types';

/**
 * In-memory implementation of QuizDatabaseClient seeded from mock data.
 * Swap this adapter with an SQLite implementation in Phase 2 without changing screens/services.
 */
class InMemoryQuizDatabase implements QuizDatabaseClient {
  private categories: QuizCategory[] = [...QUIZ_CATEGORIES];
  private quizzes: FeaturedQuiz[] = [...FEATURED_QUIZZES];
  private dailyChallenge: FeaturedQuiz = { ...DAILY_CHALLENGE };
  private userStats: UserStats = { ...USER_STATS };
  private attempts: QuizAttemptRecord[] = [];

  async getCategories(): Promise<QuizCategory[]> {
    return [...this.categories];
  }

  async getFeaturedQuizzes(): Promise<FeaturedQuiz[]> {
    return [...this.quizzes];
  }

  async getDailyChallenge(): Promise<FeaturedQuiz> {
    return { ...this.dailyChallenge };
  }

  async getUserStats(): Promise<UserStats> {
    return { ...this.userStats };
  }

  async getAttempts(): Promise<QuizAttemptRecord[]> {
    return [...this.attempts];
  }

  async recordAttempt(
    attempt: Omit<QuizAttemptRecord, 'id' | 'completedAt'>,
  ): Promise<QuizAttemptRecord> {
    const record: QuizAttemptRecord = {
      ...attempt,
      id: `attempt-${Date.now()}-${this.attempts.length + 1}`,
      completedAt: new Date().toISOString(),
    };
    this.attempts = [record, ...this.attempts];
    this.userStats = {
      ...this.userStats,
      totalXp: this.userStats.totalXp + record.xpEarned,
    };
    return record;
  }
}

export const quizDatabase: QuizDatabaseClient = new InMemoryQuizDatabase();
