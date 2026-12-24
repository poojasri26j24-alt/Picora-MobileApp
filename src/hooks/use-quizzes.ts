import { useMemo } from 'react';

import { useChallengeStore, useQuizStore } from '@/stores';
import { filterQuizzesByDifficulty, searchCategories } from '@/utils';

export function useQuizzes() {
  const { state, setDifficulty, setSearchQuery, openPreview, closePreview } = useQuizStore();
  const { totalPoints, streakDays, accuracyPercent, quizHistory } = useChallengeStore();

  const liveCategories = useMemo(() => {
    return state.categories.map((category) => {
      const attemptsInCategory = quizHistory.filter(
        (entry) => entry.categoryId === category.id,
      ).length;
      return {
        ...category,
        completedQuizzes: Math.min(category.totalQuizzes, attemptsInCategory),
      };
    });
  }, [quizHistory, state.categories]);

  const liveUserStats = useMemo(
    () => ({
      ...state.userStats,
      totalXp: totalPoints,
      streakDays,
      accuracyPercent,
      level: Math.max(1, Math.floor(totalPoints / 200) + 1),
    }),
    [accuracyPercent, state.userStats, streakDays, totalPoints],
  );

  const filteredQuizzes = useMemo(
    () => filterQuizzesByDifficulty(state.featuredQuizzes, state.selectedDifficulty),
    [state.featuredQuizzes, state.selectedDifficulty],
  );

  const visibleCategories = useMemo(
    () => searchCategories(liveCategories, state.searchQuery),
    [liveCategories, state.searchQuery],
  );

  return {
    categories: liveCategories,
    visibleCategories,
    featuredQuizzes: state.featuredQuizzes,
    filteredQuizzes,
    dailyChallenge: state.dailyChallenge,
    userStats: liveUserStats,
    selectedDifficulty: state.selectedDifficulty,
    searchQuery: state.searchQuery,
    previewQuiz: state.previewQuiz,
    setDifficulty,
    setSearchQuery,
    openPreview,
    closePreview,
  };
}
