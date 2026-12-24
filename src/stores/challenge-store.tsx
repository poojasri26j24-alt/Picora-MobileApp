import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { ALL_CHALLENGES, contentRegistry, TODAY_DATE_KEY } from '@/data';
import { persistence, type PersistedAnswerRow } from '@/database';
import type {
  AchievementBadge,
  CompletedChallengeRecord,
  Difficulty,
  QuizHistoryEntry,
} from '@/types';

export type CompleteChallengeInput = {
  challengeId: string;
  score: number;
  totalQuestions: number;
  timeTakenSeconds: number;
  baseXpReward: number;
};

export type CompleteChallengeResult = {
  xpAwarded: number;
  duplicateBlocked: boolean;
};

export type QuizOutcomeInput = {
  title: string;
  categoryId: string;
  difficulty: Difficulty;
  correct: number;
  incorrect: number;
  totalQuestions: number;
  xpEarned: number;
  timeTakenSeconds: number;
  isChallenge?: boolean;
  answers?: PersistedAnswerRow[];
};

type ChallengeStoreContextValue = {
  totalPoints: number;
  streakDays: number;
  totalQuizzesTaken: number;
  questionsAnswered: number;
  correctAnswers: number;
  incorrectAnswers: number;
  accuracyPercent: number;
  quizHistory: QuizHistoryEntry[];
  completedChallenges: Record<string, CompletedChallengeRecord>;
  completedChallengeCount: number;
  achievements: AchievementBadge[];
  isChallengeCompleted: (challengeId: string) => boolean;
  getCompletedChallenge: (challengeId: string) => CompletedChallengeRecord | undefined;
  recordChallengeCompletion: (input: CompleteChallengeInput) => CompleteChallengeResult;
  awardStandardQuizPoints: (xp: number) => void;
  recordQuizOutcome: (outcome: QuizOutcomeInput) => void;
  resetProgress: () => void;
};

const ChallengeStoreContext = createContext<ChallengeStoreContextValue | null>(null);

export function ChallengeStoreProvider({ children }: { children: ReactNode }) {
  const [totalPoints, setTotalPoints] = useState<number>(1240);
  const [streakDays, setStreakDays] = useState<number>(7);
  const [quizHistory, setQuizHistory] = useState<QuizHistoryEntry[]>([]);
  const [completedChallenges, setCompletedChallenges] = useState<
    Record<string, CompletedChallengeRecord>
  >({});

  useEffect(() => {
    let active = true;
    persistence
      .initialize()
      .then((snapshot) => {
        if (!active) return;
        setTotalPoints(snapshot.profile.totalPoints);
        setStreakDays(snapshot.profile.streakDays);
        setQuizHistory(snapshot.quizHistory);
        setCompletedChallenges(snapshot.completedChallenges);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const totalQuizzesTaken = quizHistory.length;
  const correctAnswers = useMemo(
    () => quizHistory.reduce((sum, entry) => sum + entry.score, 0),
    [quizHistory],
  );
  const incorrectAnswers = useMemo(
    () => quizHistory.reduce((sum, entry) => sum + entry.incorrectCount, 0),
    [quizHistory],
  );
  const questionsAnswered = correctAnswers + incorrectAnswers;
  const accuracyPercent =
    questionsAnswered > 0 ? Math.round((correctAnswers / questionsAnswered) * 100) : 0;

  const isChallengeCompleted = useCallback(
    (challengeId: string) => completedChallenges[challengeId] !== undefined,
    [completedChallenges],
  );

  const getCompletedChallenge = useCallback(
    (challengeId: string) => completedChallenges[challengeId],
    [completedChallenges],
  );

  const recordQuizOutcome = useCallback((outcome: QuizOutcomeInput) => {
    const category = contentRegistry
      .getCategories()
      .find((c) => c.id === outcome.categoryId);
    const accuracy =
      outcome.totalQuestions > 0
        ? Math.round((outcome.correct / outcome.totalQuestions) * 100)
        : 0;

    const entry: QuizHistoryEntry = {
      id: `hist-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: outcome.title,
      categoryId: outcome.categoryId,
      categoryName: category?.name ?? 'Mixed Culture',
      difficulty: outcome.difficulty,
      score: outcome.correct,
      totalQuestions: outcome.totalQuestions,
      incorrectCount: outcome.incorrect,
      accuracyPercent: accuracy,
      xpEarned: outcome.xpEarned,
      timeTakenSeconds: outcome.timeTakenSeconds,
      completedAt: new Date().toISOString(),
      isChallenge: outcome.isChallenge,
    };

    setQuizHistory((prev) => [entry, ...prev]);
    persistence
      .saveQuizAttemptWithAnswers(entry, outcome.answers ?? [])
      .catch(() => undefined);
  }, []);

  const recordChallengeCompletion = useCallback(
    (input: CompleteChallengeInput): CompleteChallengeResult => {
      if (completedChallenges[input.challengeId]) {
        return { xpAwarded: 0, duplicateBlocked: true };
      }

      const accuracy =
        input.totalQuestions > 0
          ? Math.round((input.score / input.totalQuestions) * 100)
          : 0;

      const record: CompletedChallengeRecord = {
        challengeId: input.challengeId,
        score: input.score,
        totalQuestions: input.totalQuestions,
        accuracyPercent: accuracy,
        xpAwarded: input.baseXpReward,
        timeTakenSeconds: input.timeTakenSeconds,
        completedAt: new Date().toISOString(),
      };

      const challenge = ALL_CHALLENGES.find((c) => c.id === input.challengeId);
      const isTodayDaily = challenge?.kind === 'daily' && challenge.dateKey === TODAY_DATE_KEY;
      const nextPoints = totalPoints + input.baseXpReward;
      const nextStreak = isTodayDaily ? streakDays + 1 : streakDays;

      setCompletedChallenges((prev) => ({
        ...prev,
        [input.challengeId]: record,
      }));
      setTotalPoints(nextPoints);
      if (isTodayDaily) {
        setStreakDays(nextStreak);
      }

      persistence.saveCompletedChallenge(record).catch(() => undefined);
      persistence.savePointsAndStreak(nextPoints, nextStreak).catch(() => undefined);

      return { xpAwarded: input.baseXpReward, duplicateBlocked: false };
    },
    [completedChallenges, streakDays, totalPoints],
  );

  const awardStandardQuizPoints = useCallback(
    (xp: number) => {
      if (xp > 0) {
        const nextPoints = totalPoints + xp;
        const nextStreak = Math.max(1, streakDays);
        setTotalPoints(nextPoints);
        if (nextStreak !== streakDays) {
          setStreakDays(nextStreak);
        }
        persistence.savePointsAndStreak(nextPoints, nextStreak).catch(() => undefined);
      }
    },
    [streakDays, totalPoints],
  );

  const resetProgress = useCallback(() => {
    setTotalPoints(0);
    setStreakDays(0);
    setQuizHistory([]);
    setCompletedChallenges({});
    persistence.resetProgress().catch(() => undefined);
  }, []);

  const completedChallengeCount = Object.keys(completedChallenges).length;

  const achievements = useMemo<AchievementBadge[]>(() => {
    const hasDaily = isChallengeCompleted(`daily-challenge-${TODAY_DATE_KEY}`);
    const hasHighAccuracy = quizHistory.some((entry) => entry.accuracyPercent >= 80);

    return [
      {
        id: 'streak-7',
        title: '7-Day Streak',
        description: 'Maintained a 7+ day cultural learning streak',
        icon: {
          ios: 'flame.fill',
          android: 'local_fire_department',
          web: 'local_fire_department',
        },
        tintKey: 'warning',
        mutedKey: 'warningMuted',
        unlocked: streakDays >= 7,
        progressLabel: `${Math.min(streakDays, 7)}/7 days`,
      },
      {
        id: 'daily-winner',
        title: 'Daily Challenger',
        description: 'Complete today’s timed Daily Cultural Challenge',
        icon: { ios: 'bolt.fill', android: 'bolt', web: 'bolt' },
        tintKey: 'primary',
        mutedKey: 'primaryMuted',
        unlocked: hasDaily,
        progressLabel: hasDaily ? 'Claimed' : '0/1 today',
      },
      {
        id: 'sharpshooter',
        title: 'Cultural Sharpshooter',
        description: 'Score 80%+ accuracy on any quiz or challenge',
        icon: {
          ios: 'checkmark.seal.fill',
          android: 'verified',
          web: 'verified',
        },
        tintKey: 'accent',
        mutedKey: 'accentMuted',
        unlocked: hasHighAccuracy,
        progressLabel: hasHighAccuracy ? 'Unlocked' : '80%+ needed',
      },
      {
        id: 'challenge-collector',
        title: 'Heritage Champion',
        description: 'Complete 3 cultural challenges without repeating',
        icon: {
          ios: 'trophy.fill',
          android: 'emoji_events',
          web: 'emoji_events',
        },
        tintKey: 'info',
        mutedKey: 'infoMuted',
        unlocked: completedChallengeCount >= 3,
        progressLabel: `${Math.min(completedChallengeCount, 3)}/3 done`,
      },
    ];
  }, [completedChallengeCount, isChallengeCompleted, quizHistory, streakDays]);

  useEffect(() => {
    const unlockedIds = achievements.filter((item) => item.unlocked).map((item) => item.id);
    if (unlockedIds.length > 0) {
      persistence.syncUnlockedAchievements(unlockedIds).catch(() => undefined);
    }
  }, [achievements]);

  const value = useMemo<ChallengeStoreContextValue>(
    () => ({
      totalPoints,
      streakDays,
      totalQuizzesTaken,
      questionsAnswered,
      correctAnswers,
      incorrectAnswers,
      accuracyPercent,
      quizHistory,
      completedChallenges,
      completedChallengeCount,
      achievements,
      isChallengeCompleted,
      getCompletedChallenge,
      recordChallengeCompletion,
      awardStandardQuizPoints,
      recordQuizOutcome,
      resetProgress,
    }),
    [
      totalPoints,
      streakDays,
      totalQuizzesTaken,
      questionsAnswered,
      correctAnswers,
      incorrectAnswers,
      accuracyPercent,
      quizHistory,
      completedChallenges,
      completedChallengeCount,
      achievements,
      isChallengeCompleted,
      getCompletedChallenge,
      recordChallengeCompletion,
      awardStandardQuizPoints,
      recordQuizOutcome,
      resetProgress,
    ],
  );

  return (
    <ChallengeStoreContext.Provider value={value}>{children}</ChallengeStoreContext.Provider>
  );
}

export function useChallengeStore(): ChallengeStoreContextValue {
  const context = useContext(ChallengeStoreContext);
  if (!context) {
    throw new Error('useChallengeStore must be used inside ChallengeStoreProvider.');
  }
  return context;
}
