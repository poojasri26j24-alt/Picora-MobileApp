import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';

import { contentRegistry, DAILY_CHALLENGE, FEATURED_QUIZZES, USER_STATS } from '@/data';
import type { Difficulty, FeaturedQuiz, QuizCategory, UserStats } from '@/types';

type QuizState = {
  categories: QuizCategory[];
  featuredQuizzes: FeaturedQuiz[];
  dailyChallenge: FeaturedQuiz;
  userStats: UserStats;
  selectedDifficulty: 'All' | Difficulty;
  searchQuery: string;
  previewQuiz: FeaturedQuiz | null;
};

type QuizAction =
  | { type: 'SET_DIFFICULTY'; payload: 'All' | Difficulty }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'OPEN_PREVIEW'; payload: FeaturedQuiz }
  | { type: 'CLOSE_PREVIEW' };

const initialState: QuizState = {
  categories: contentRegistry.getCategories(),
  featuredQuizzes: FEATURED_QUIZZES,
  dailyChallenge: DAILY_CHALLENGE,
  userStats: USER_STATS,
  selectedDifficulty: 'All',
  searchQuery: '',
  previewQuiz: null,
};

function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case 'SET_DIFFICULTY':
      return { ...state, selectedDifficulty: action.payload };
    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };
    case 'OPEN_PREVIEW':
      return { ...state, previewQuiz: action.payload };
    case 'CLOSE_PREVIEW':
      return { ...state, previewQuiz: null };
    default:
      return state;
  }
}

type QuizStoreContextValue = {
  state: QuizState;
  setDifficulty: (difficulty: 'All' | Difficulty) => void;
  setSearchQuery: (query: string) => void;
  openPreview: (quiz: FeaturedQuiz) => void;
  closePreview: () => void;
};

const QuizStoreContext = createContext<QuizStoreContextValue | null>(null);

export function QuizStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(quizReducer, initialState);

  const value = useMemo<QuizStoreContextValue>(
    () => ({
      state,
      setDifficulty: (difficulty) => dispatch({ type: 'SET_DIFFICULTY', payload: difficulty }),
      setSearchQuery: (query) => dispatch({ type: 'SET_SEARCH_QUERY', payload: query }),
      openPreview: (quiz) => dispatch({ type: 'OPEN_PREVIEW', payload: quiz }),
      closePreview: () => dispatch({ type: 'CLOSE_PREVIEW' }),
    }),
    [state],
  );

  return <QuizStoreContext.Provider value={value}>{children}</QuizStoreContext.Provider>;
}

export function useQuizStore(): QuizStoreContextValue {
  const context = useContext(QuizStoreContext);
  if (!context) {
    throw new Error('useQuizStore must be used inside QuizStoreProvider.');
  }
  return context;
}
