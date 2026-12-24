import { quizDatabase } from '@/database';
import type { QuizAttemptRecord, UserStats } from '@/types';

export const statsService = {
  getUserStats(): Promise<UserStats> {
    return quizDatabase.getUserStats();
  },

  getAttemptHistory(): Promise<QuizAttemptRecord[]> {
    return quizDatabase.getAttempts();
  },

  recordQuizAttempt(
    attempt: Omit<QuizAttemptRecord, 'id' | 'completedAt'>,
  ): Promise<QuizAttemptRecord> {
    return quizDatabase.recordAttempt(attempt);
  },
};
