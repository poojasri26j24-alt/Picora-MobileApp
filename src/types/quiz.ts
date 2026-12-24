import type { AndroidSymbol } from 'expo-symbols';
import type { SFSymbol } from 'sf-symbols-typescript';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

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
