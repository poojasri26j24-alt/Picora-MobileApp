import { useMemo } from 'react';

import { useQuizStore } from '@/stores';
import { filterQuizzesByDifficulty, searchCategories } from '@/utils';

export function useQuizzes() {
  const { state, setDifficulty, setSearchQuery, openPreview, closePreview } = useQuizStore();

  const filteredQuizzes = useMemo(
    () => filterQuizzesByDifficulty(state.featuredQuizzes, state.selectedDifficulty),
    [state.featuredQuizzes, state.selectedDifficulty],
  );

  const visibleCategories = useMemo(
    () => searchCategories(state.categories, state.searchQuery),
    [state.categories, state.searchQuery],
  );

  return {
    categories: state.categories,
    visibleCategories,
    featuredQuizzes: state.featuredQuizzes,
    filteredQuizzes,
    dailyChallenge: state.dailyChallenge,
    userStats: state.userStats,
    selectedDifficulty: state.selectedDifficulty,
    searchQuery: state.searchQuery,
    previewQuiz: state.previewQuiz,
    setDifficulty,
    setSearchQuery,
    openPreview,
    closePreview,
  };
}
