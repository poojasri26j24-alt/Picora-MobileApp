import { contentRegistry } from '@/data';
import type { QuizHistoryEntry } from '@/types';

export type CategoryPerformancePoint = {
  categoryId: string;
  categoryName: string;
  tint: string;
  attempts: number;
  averageAccuracy: number;
  totalCorrect: number;
  totalQuestions: number;
};

export type WeeklyActivityPoint = {
  dayLabel: string;
  dateKey: string;
  xp: number;
  quizzes: number;
};

export type ScoreTrendPoint = {
  id: string;
  label: string;
  accuracyPercent: number;
  title: string;
};

export type ScoreImprovementSummary = {
  points: ScoreTrendPoint[];
  deltaPercent: number;
  latestAccuracy: number;
  bestAccuracy: number;
};

export type LearningCompletionSummary = {
  completedTopics: number;
  totalTopics: number;
  completionPercent: number;
  completedCategoriesCount: number;
};

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export const analyticsService = {
  getCategoryPerformance(history: QuizHistoryEntry[]): CategoryPerformancePoint[] {
    return contentRegistry.getCategories().map((category) => {
      const entries = history.filter((item) => item.categoryId === category.id);
      const totalCorrect = entries.reduce((sum, item) => sum + item.score, 0);
      const totalQuestions = entries.reduce((sum, item) => sum + item.totalQuestions, 0);
      const averageAccuracy =
        totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

      return {
        categoryId: category.id,
        categoryName: category.name,
        tint: category.tint,
        attempts: entries.length,
        averageAccuracy,
        totalCorrect,
        totalQuestions,
      };
    }).filter((point) => point.attempts > 0);
  },

  getWeeklyActivity(history: QuizHistoryEntry[]): WeeklyActivityPoint[] {
    // Anchor 7-day window to the most recent saved quiz date (or today) so seeded & new quizzes align cleanly
    const latestMs = history.reduce((max, entry) => {
      const t = Date.parse(entry.completedAt);
      return Number.isFinite(t) && t > max ? t : max;
    }, Date.now());

    const anchorDate = new Date(latestMs);
    anchorDate.setUTCHours(0, 0, 0, 0);

    const days: WeeklyActivityPoint[] = [];
    for (let offset = 6; offset >= 0; offset -= 1) {
      const d = new Date(anchorDate);
      d.setUTCDate(anchorDate.getUTCDate() - offset);
      const dateKey = d.toISOString().slice(0, 10);
      const dayLabel = DAY_NAMES[d.getUTCDay()];

      const dayEntries = history.filter(
        (entry) => entry.completedAt.slice(0, 10) === dateKey,
      );
      const xp = dayEntries.reduce((sum, entry) => sum + entry.xpEarned, 0);

      days.push({
        dayLabel,
        dateKey,
        xp,
        quizzes: dayEntries.length,
      });
    }
    return days;
  },

  getScoreImprovement(history: QuizHistoryEntry[]): ScoreImprovementSummary {
    // Reverse to chronological order (oldest -> newest) for trend chart
    const chronological = [...history].slice(0, 8).reverse();
    const points: ScoreTrendPoint[] = chronological.map((entry, index) => ({
      id: entry.id,
      label: `#${index + 1}`,
      accuracyPercent: entry.accuracyPercent,
      title: entry.title,
    }));

    if (points.length === 0) {
      return { points: [], deltaPercent: 0, latestAccuracy: 0, bestAccuracy: 0 };
    }

    const latestAccuracy = points[points.length - 1].accuracyPercent;
    const bestAccuracy = Math.max(...points.map((p) => p.accuracyPercent));

    let deltaPercent = 0;
    if (points.length >= 2) {
      const split = Math.floor(points.length / 2);
      const earlier = points.slice(0, split);
      const recent = points.slice(split);
      const earlierAvg =
        earlier.reduce((sum, p) => sum + p.accuracyPercent, 0) / earlier.length;
      const recentAvg =
        recent.reduce((sum, p) => sum + p.accuracyPercent, 0) / recent.length;
      deltaPercent = Math.round(recentAvg - earlierAvg);
    }

    return { points, deltaPercent, latestAccuracy, bestAccuracy };
  },

  getLearningCompletion(completedTopicIds: string[]): LearningCompletionSummary {
    const topics = contentRegistry.getTopics();
    const totalTopics = topics.length;
    const completedSet = new Set(completedTopicIds);
    const completedTopics = topics.filter((topic) =>
      completedSet.has(topic.id),
    ).length;
    const completionPercent =
      totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

    const completedCategoriesCount = contentRegistry.getCategories().filter((category) => {
      const catTopics = topics.filter((t) => t.categoryId === category.id);
      return catTopics.length > 0 && catTopics.every((t) => completedSet.has(t.id));
    }).length;

    return {
      completedTopics,
      totalTopics,
      completionPercent,
      completedCategoriesCount,
    };
  },
};
