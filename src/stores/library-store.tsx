import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { persistence } from '@/database';

const MAX_RECENT_TOPICS = 6;
const INITIAL_BOOKMARKS = ['tc-thirukkural-ethics', 'ma-dravidian-engineering'];
const INITIAL_RECENT = ['ic-pluralism-syncretism', 'fe-harvest-agrarian'];
const INITIAL_COMPLETED = ['ic-gurukula-knowledge', 'fe-harvest-agrarian'];
const INITIAL_LIKED = ['tc-sangam-landscape', 'fe-light-renewal'];

type LibraryStoreContextValue = {
  bookmarkedTopicIds: string[];
  recentlyViewedIds: string[];
  completedTopicIds: string[];
  likedTopicIds: string[];
  selectedCategoryFilter: string;
  isBookmarked: (topicId: string) => boolean;
  isCompleted: (topicId: string) => boolean;
  isLiked: (topicId: string) => boolean;
  toggleBookmark: (topicId: string) => void;
  toggleCompleted: (topicId: string) => void;
  toggleLike: (topicId: string) => void;
  recordRecentlyViewed: (topicId: string) => void;
  clearRecentlyViewed: () => void;
  clearAllBookmarks: () => void;
  resetLibraryProgress: () => void;
  setCategoryFilter: (categoryId: string) => void;
};

const LibraryStoreContext = createContext<LibraryStoreContextValue | null>(null);

export function LibraryStoreProvider({ children }: { children: ReactNode }) {
  const [bookmarkedTopicIds, setBookmarkedTopicIds] = useState<string[]>(INITIAL_BOOKMARKS);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(INITIAL_RECENT);
  const [completedTopicIds, setCompletedTopicIds] = useState<string[]>(INITIAL_COMPLETED);
  const [likedTopicIds, setLikedTopicIds] = useState<string[]>(INITIAL_LIKED);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  useEffect(() => {
    let active = true;
    persistence
      .initialize()
      .then((snapshot) => {
        if (!active) return;
        setBookmarkedTopicIds(snapshot.bookmarkedTopicIds);
        setCompletedTopicIds(snapshot.completedTopicIds);
        setLikedTopicIds(snapshot.likedTopicIds);
        setRecentlyViewedIds(snapshot.recentlyViewedIds);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const isBookmarked = useCallback(
    (topicId: string) => bookmarkedTopicIds.includes(topicId),
    [bookmarkedTopicIds],
  );

  const isCompleted = useCallback(
    (topicId: string) => completedTopicIds.includes(topicId),
    [completedTopicIds],
  );

  const isLiked = useCallback(
    (topicId: string) => likedTopicIds.includes(topicId),
    [likedTopicIds],
  );

  const toggleBookmark = useCallback((topicId: string) => {
    setBookmarkedTopicIds((current) => {
      const exists = current.includes(topicId);
      persistence.setBookmarked(topicId, !exists).catch(() => undefined);
      return exists ? current.filter((id) => id !== topicId) : [topicId, ...current];
    });
  }, []);

  const toggleCompleted = useCallback((topicId: string) => {
    setCompletedTopicIds((current) => {
      const exists = current.includes(topicId);
      persistence.setTopicCompleted(topicId, !exists).catch(() => undefined);
      return exists ? current.filter((id) => id !== topicId) : [topicId, ...current];
    });
  }, []);

  const toggleLike = useCallback((topicId: string) => {
    setLikedTopicIds((current) => {
      const exists = current.includes(topicId);
      persistence.setTopicLiked(topicId, !exists).catch(() => undefined);
      return exists ? current.filter((id) => id !== topicId) : [topicId, ...current];
    });
  }, []);

  const recordRecentlyViewed = useCallback((topicId: string) => {
    setRecentlyViewedIds((current) => {
      if (current[0] === topicId) return current;
      const filtered = current.filter((id) => id !== topicId);
      persistence.recordRecentTopic(topicId).catch(() => undefined);
      return [topicId, ...filtered].slice(0, MAX_RECENT_TOPICS);
    });
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    setRecentlyViewedIds([]);
    persistence.clearRecentTopics().catch(() => undefined);
  }, []);

  const clearAllBookmarks = useCallback(() => {
    setBookmarkedTopicIds([]);
    persistence.clearBookmarks().catch(() => undefined);
  }, []);

  const resetLibraryProgress = useCallback(() => {
    setCompletedTopicIds([]);
    setRecentlyViewedIds([]);
    persistence.resetLibraryProgress().catch(() => undefined);
  }, []);

  const value = useMemo<LibraryStoreContextValue>(
    () => ({
      bookmarkedTopicIds,
      recentlyViewedIds,
      completedTopicIds,
      likedTopicIds,
      selectedCategoryFilter,
      isBookmarked,
      isCompleted,
      isLiked,
      toggleBookmark,
      toggleCompleted,
      toggleLike,
      recordRecentlyViewed,
      clearRecentlyViewed,
      clearAllBookmarks,
      resetLibraryProgress,
      setCategoryFilter: setSelectedCategoryFilter,
    }),
    [
      bookmarkedTopicIds,
      recentlyViewedIds,
      completedTopicIds,
      likedTopicIds,
      selectedCategoryFilter,
      isBookmarked,
      isCompleted,
      isLiked,
      toggleBookmark,
      toggleCompleted,
      toggleLike,
      recordRecentlyViewed,
      clearRecentlyViewed,
      clearAllBookmarks,
      resetLibraryProgress,
    ],
  );

  return (
    <LibraryStoreContext.Provider value={value}>{children}</LibraryStoreContext.Provider>
  );
}

export function useLibraryStore(): LibraryStoreContextValue {
  const context = useContext(LibraryStoreContext);
  if (!context) {
    throw new Error('useLibraryStore must be used inside LibraryStoreProvider.');
  }
  return context;
}
