import type {
  PersistedAnswerRow,
  PersistedSnapshot,
  QuizPersistenceAdapter,
} from '@/database/persistence.types';
import type { CompletedChallengeRecord, QuizHistoryEntry } from '@/types';

const STORAGE_KEY = 'quizora_local_db_v1';

const DEFAULT_SNAPSHOT: PersistedSnapshot = {
  profile: {
    displayName: 'Pooja Sri',
    email: 'poojasri.26j24@kprcas.ac.in',
    avatarColor: '#5B4BFF',
    initials: 'PS',
    totalPoints: 1240,
    streakDays: 7,
  },
  settings: {
    themeMode: 'system',
    soundEffectsEnabled: true,
    tactileFeedbackEnabled: true,
    dailyReminderEnabled: true,
    streakAlertsEnabled: true,
    achievementAlertsEnabled: true,
  },
  bookmarkedTopicIds: ['tc-thirukkural-ethics', 'ma-dravidian-engineering'],
  completedTopicIds: ['ic-gurukula-knowledge', 'fe-harvest-agrarian'],
  likedTopicIds: ['tc-sangam-landscape', 'fe-light-renewal'],
  recentlyViewedIds: ['ic-pluralism-syncretism', 'fe-harvest-agrarian'],
  quizHistory: [
    {
      id: 'hist-1',
      title: 'Tamil Culture & Sangam Classics',
      categoryId: 'tamil-culture',
      categoryName: 'Tamil Culture',
      difficulty: 'Moderate',
      score: 9,
      totalQuestions: 10,
      incorrectCount: 1,
      accuracyPercent: 90,
      xpEarned: 130,
      timeTakenSeconds: 142,
      completedAt: '2026-12-24T10:15:00.000Z',
    },
    {
      id: 'hist-2',
      title: 'Monuments & Temple Wonders',
      categoryId: 'monuments-architecture',
      categoryName: 'Monuments & Architecture',
      difficulty: 'Hard',
      score: 8,
      totalQuestions: 10,
      incorrectCount: 2,
      accuracyPercent: 80,
      xpEarned: 144,
      timeTakenSeconds: 168,
      completedAt: '2026-12-23T17:40:00.000Z',
    },
    {
      id: 'hist-3',
      title: 'Festivals of India & Light',
      categoryId: 'festivals',
      categoryName: 'Festivals',
      difficulty: 'Easy',
      score: 9,
      totalQuestions: 10,
      incorrectCount: 1,
      accuracyPercent: 90,
      xpEarned: 90,
      timeTakenSeconds: 112,
      completedAt: '2026-12-22T15:10:00.000Z',
    },
    {
      id: 'hist-4',
      title: 'Cultural Pluralism & Syncretism',
      categoryId: 'indian-culture',
      categoryName: 'Indian Culture',
      difficulty: 'Moderate',
      score: 7,
      totalQuestions: 10,
      incorrectCount: 3,
      accuracyPercent: 70,
      xpEarned: 110,
      timeTakenSeconds: 155,
      completedAt: '2026-12-21T11:20:00.000Z',
    },
  ],
  completedChallenges: {},
  unlockedAchievementIds: ['streak-7', 'sharpshooter'],
};

function readWebSnapshot(): PersistedSnapshot {
  if (typeof window === 'undefined' || !window.localStorage) {
    return structuredClone(DEFAULT_SNAPSHOT);
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SNAPSHOT));
      return structuredClone(DEFAULT_SNAPSHOT);
    }
    return JSON.parse(raw) as PersistedSnapshot;
  } catch {
    return structuredClone(DEFAULT_SNAPSHOT);
  }
}

function writeWebSnapshot(mutator: (draft: PersistedSnapshot) => void): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const next = readWebSnapshot();
    mutator(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export const persistence: QuizPersistenceAdapter = {
  async initialize() {
    return readWebSnapshot();
  },
  async saveProfileInfo(updates) {
    writeWebSnapshot((draft) => {
      draft.profile = { ...draft.profile, ...updates };
    });
  },
  async savePointsAndStreak(totalPoints, streakDays) {
    writeWebSnapshot((draft) => {
      draft.profile.totalPoints = totalPoints;
      draft.profile.streakDays = streakDays;
    });
  },
  async saveSettings(settings) {
    writeWebSnapshot((draft) => {
      draft.settings = settings;
    });
  },
  async setBookmarked(topicId, bookmarked) {
    writeWebSnapshot((draft) => {
      const next = draft.bookmarkedTopicIds.filter((id) => id !== topicId);
      draft.bookmarkedTopicIds = bookmarked ? [topicId, ...next] : next;
    });
  },
  async clearBookmarks() {
    writeWebSnapshot((draft) => {
      draft.bookmarkedTopicIds = [];
    });
  },
  async setTopicCompleted(topicId, completed) {
    writeWebSnapshot((draft) => {
      const next = draft.completedTopicIds.filter((id) => id !== topicId);
      draft.completedTopicIds = completed ? [topicId, ...next] : next;
    });
  },
  async setTopicLiked(topicId, liked) {
    writeWebSnapshot((draft) => {
      const next = draft.likedTopicIds.filter((id) => id !== topicId);
      draft.likedTopicIds = liked ? [topicId, ...next] : next;
    });
  },
  async recordRecentTopic(topicId) {
    writeWebSnapshot((draft) => {
      draft.recentlyViewedIds = [
        topicId,
        ...draft.recentlyViewedIds.filter((id) => id !== topicId),
      ].slice(0, 6);
    });
  },
  async clearRecentTopics() {
    writeWebSnapshot((draft) => {
      draft.recentlyViewedIds = [];
    });
  },
  async saveQuizAttemptWithAnswers(entry: QuizHistoryEntry, _answers: PersistedAnswerRow[]) {
    writeWebSnapshot((draft) => {
      draft.quizHistory = [entry, ...draft.quizHistory];
    });
  },
  async saveCompletedChallenge(record: CompletedChallengeRecord) {
    writeWebSnapshot((draft) => {
      if (!draft.completedChallenges[record.challengeId]) {
        draft.completedChallenges[record.challengeId] = record;
      }
    });
  },
  async syncUnlockedAchievements(unlockedIds) {
    writeWebSnapshot((draft) => {
      draft.unlockedAchievementIds = Array.from(
        new Set([...draft.unlockedAchievementIds, ...unlockedIds]),
      );
    });
  },
  async resetProgress() {
    writeWebSnapshot((draft) => {
      draft.profile.totalPoints = 0;
      draft.profile.streakDays = 0;
      draft.quizHistory = [];
      draft.completedChallenges = {};
      draft.unlockedAchievementIds = [];
    });
  },
  async resetLibraryProgress() {
    writeWebSnapshot((draft) => {
      draft.completedTopicIds = [];
      draft.recentlyViewedIds = [];
    });
  },
};
