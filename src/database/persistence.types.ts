import type {
  CompletedChallengeRecord,
  QuizHistoryEntry,
  ThemeMode,
} from '@/types';

export type PersistedProfile = {
  displayName: string;
  email: string;
  avatarColor: string;
  initials: string;
  totalPoints: number;
  streakDays: number;
};

export type PersistedSettings = {
  themeMode: ThemeMode;
  soundEffectsEnabled: boolean;
  tactileFeedbackEnabled: boolean;
  dailyReminderEnabled: boolean;
  streakAlertsEnabled: boolean;
  achievementAlertsEnabled: boolean;
};

export type PersistedAnswerRow = {
  questionId: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
};

export type PersistedSnapshot = {
  profile: PersistedProfile;
  settings: PersistedSettings;
  bookmarkedTopicIds: string[];
  completedTopicIds: string[];
  likedTopicIds: string[];
  recentlyViewedIds: string[];
  quizHistory: QuizHistoryEntry[];
  completedChallenges: Record<string, CompletedChallengeRecord>;
  unlockedAchievementIds: string[];
};

export interface QuizPersistenceAdapter {
  initialize(): Promise<PersistedSnapshot>;
  saveProfileInfo(updates: {
    displayName: string;
    email: string;
    avatarColor: string;
    initials: string;
  }): Promise<void>;
  savePointsAndStreak(totalPoints: number, streakDays: number): Promise<void>;
  saveSettings(settings: PersistedSettings): Promise<void>;
  setBookmarked(topicId: string, bookmarked: boolean): Promise<void>;
  clearBookmarks(): Promise<void>;
  setTopicCompleted(topicId: string, completed: boolean): Promise<void>;
  setTopicLiked(topicId: string, liked: boolean): Promise<void>;
  recordRecentTopic(topicId: string): Promise<void>;
  clearRecentTopics(): Promise<void>;
  saveQuizAttemptWithAnswers(
    entry: QuizHistoryEntry,
    answers: PersistedAnswerRow[],
  ): Promise<void>;
  saveCompletedChallenge(record: CompletedChallengeRecord): Promise<void>;
  syncUnlockedAchievements(unlockedIds: string[]): Promise<void>;
  resetProgress(): Promise<void>;
  resetLibraryProgress(): Promise<void>;
}
