import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { ALL_CHALLENGES, TODAY_DATE_KEY, USER_STATS } from '@/data';
import type { AchievementBadge, CompletedChallengeRecord } from '@/types';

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

type ChallengeStoreContextValue = {
  totalPoints: number;
  streakDays: number;
  completedChallenges: Record<string, CompletedChallengeRecord>;
  completedChallengeCount: number;
  achievements: AchievementBadge[];
  isChallengeCompleted: (challengeId: string) => boolean;
  getCompletedChallenge: (challengeId: string) => CompletedChallengeRecord | undefined;
  recordChallengeCompletion: (input: CompleteChallengeInput) => CompleteChallengeResult;
  awardStandardQuizPoints: (xp: number) => void;
};

const ChallengeStoreContext = createContext<ChallengeStoreContextValue | null>(null);

export function ChallengeStoreProvider({ children }: { children: ReactNode }) {
  const [totalPoints, setTotalPoints] = useState<number>(USER_STATS.totalXp);
  const [streakDays, setStreakDays] = useState<number>(USER_STATS.streakDays);
  const [completedChallenges, setCompletedChallenges] = useState<
    Record<string, CompletedChallengeRecord>
  >({});

  const isChallengeCompleted = useCallback(
    (challengeId: string) => completedChallenges[challengeId] !== undefined,
    [completedChallenges],
  );

  const getCompletedChallenge = useCallback(
    (challengeId: string) => completedChallenges[challengeId],
    [completedChallenges],
  );

  const recordChallengeCompletion = useCallback(
    (input: CompleteChallengeInput): CompleteChallengeResult => {
      // Prevent duplicate rewards if this challenge was already completed
      if (completedChallenges[input.challengeId]) {
        return { xpAwarded: 0, duplicateBlocked: true };
      }

      const accuracyPercent =
        input.totalQuestions > 0
          ? Math.round((input.score / input.totalQuestions) * 100)
          : 0;

      const record: CompletedChallengeRecord = {
        challengeId: input.challengeId,
        score: input.score,
        totalQuestions: input.totalQuestions,
        accuracyPercent,
        xpAwarded: input.baseXpReward,
        timeTakenSeconds: input.timeTakenSeconds,
        completedAt: new Date().toISOString(),
      };

      setCompletedChallenges((prev) => ({
        ...prev,
        [input.challengeId]: record,
      }));
      setTotalPoints((prev) => prev + input.baseXpReward);

      const challenge = ALL_CHALLENGES.find((c) => c.id === input.challengeId);
      if (challenge?.kind === 'daily' && challenge.dateKey === TODAY_DATE_KEY) {
        setStreakDays((prev) => prev + 1);
      }

      return { xpAwarded: input.baseXpReward, duplicateBlocked: false };
    },
    [completedChallenges],
  );

  const awardStandardQuizPoints = useCallback((xp: number) => {
    if (xp > 0) {
      setTotalPoints((prev) => prev + xp);
    }
  }, []);

  const completedChallengeCount = Object.keys(completedChallenges).length;

  const achievements = useMemo<AchievementBadge[]>(() => {
    const hasDaily = isChallengeCompleted(`daily-challenge-${TODAY_DATE_KEY}`);
    const hasHighAccuracy = Object.values(completedChallenges).some(
      (record) => record.accuracyPercent >= 80,
    );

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
        description: 'Score 80%+ accuracy on any timed challenge',
        icon: {
          ios: 'checkmark.seal.fill',
          android: 'verified',
          web: 'verified',
        },
        tintKey: 'accent',
        mutedKey: 'accentMuted',
        unlocked: hasHighAccuracy || USER_STATS.accuracyPercent >= 85,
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
  }, [completedChallengeCount, completedChallenges, isChallengeCompleted, streakDays]);

  const value = useMemo<ChallengeStoreContextValue>(
    () => ({
      totalPoints,
      streakDays,
      completedChallenges,
      completedChallengeCount,
      achievements,
      isChallengeCompleted,
      getCompletedChallenge,
      recordChallengeCompletion,
      awardStandardQuizPoints,
    }),
    [
      totalPoints,
      streakDays,
      completedChallenges,
      completedChallengeCount,
      achievements,
      isChallengeCompleted,
      getCompletedChallenge,
      recordChallengeCompletion,
      awardStandardQuizPoints,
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
