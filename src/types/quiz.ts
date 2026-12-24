import type { AndroidSymbol } from 'expo-symbols';
import type { SFSymbol } from 'sf-symbols-typescript';

export type Difficulty = 'Easy' | 'Moderate' | 'Hard';
export type QuizQuestionCount = 10 | 20 | 30;

export type QuizConfigSelection = {
  categoryId: string; // 'all' or a specific QuizCategory id
  topicId: string; // 'all' or a specific LearningTopic id
  difficulty: Difficulty;
  questionCount: QuizQuestionCount;
};

export type QuizQuestion = {
  id: string;
  categoryId: string;
  topicId: string;
  difficulty: Difficulty;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
};

export type SymbolName = {
  ios: SFSymbol;
  android: AndroidSymbol;
  web: AndroidSymbol;
};

export type QuizCategory = {
  id: string;
  name: string;
  description: string;
  icon: SymbolName;
  tint: string;
  tintMutedLight: string;
  tintMutedDark: string;
  totalQuizzes: number;
  completedQuizzes: number;
};

export type FeaturedQuiz = {
  id: string;
  title: string;
  categoryId: string;
  categoryName: string;
  description: string;
  difficulty: Difficulty;
  questionCount: number;
  durationMinutes: number;
  xpReward: number;
  isDaily?: boolean;
};

export type UserStats = {
  displayName: string;
  initials: string;
  streakDays: number;
  totalXp: number;
  accuracyPercent: number;
  level: number;
};

export type DailyGoal = {
  completedMinutes: number;
  targetMinutes: number;
  completedQuizzes: number;
  targetQuizzes: number;
  earnedPointsToday: number;
  targetPointsToday: number;
};

export type ContinueLearningItem = {
  id: string;
  title: string;
  categoryName: string;
  completedLessons: number;
  totalLessons: number;
  remainingMinutes: number;
  tint: string;
  icon: SymbolName;
  linkedQuizId: string;
};

export type PopularTopic = {
  id: string;
  categoryId: string;
  label: string;
  subtitle: string;
  quizCount: number;
  tint: string;
  tintMutedLight: string;
  tintMutedDark: string;
  icon: SymbolName;
};
