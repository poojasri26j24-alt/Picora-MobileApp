import type { Difficulty, SymbolName } from '@/types/quiz';

export type ChallengeKind = 'daily' | 'topic';

export type CulturalChallenge = {
  id: string;
  kind: ChallengeKind;
  dateKey?: string;
  title: string;
  subtitle: string;
  categoryId: string;
  topicId: string;
  difficulty: Difficulty;
  questionCount: number;
  timeLimitSeconds: number;
  xpReward: number;
  badgeTitle: string;
};

export type CompletedChallengeRecord = {
  challengeId: string;
  score: number;
  totalQuestions: number;
  accuracyPercent: number;
  xpAwarded: number;
  timeTakenSeconds: number;
  completedAt: string;
};

export type QuizHistoryEntry = {
  id: string;
  title: string;
  categoryId: string;
  categoryName: string;
  difficulty: Difficulty;
  score: number;
  totalQuestions: number;
  incorrectCount: number;
  accuracyPercent: number;
  xpEarned: number;
  timeTakenSeconds: number;
  completedAt: string;
  isChallenge?: boolean;
};

export type AchievementBadge = {
  id: string;
  title: string;
  description: string;
  icon: SymbolName;
  tintKey: 'primary' | 'accent' | 'warning' | 'info';
  mutedKey: 'primaryMuted' | 'accentMuted' | 'warningMuted' | 'infoMuted';
  unlocked: boolean;
  progressLabel: string;
};
