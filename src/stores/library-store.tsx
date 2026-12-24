import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

const MAX_RECENT_TOPICS = 6;
const INITIAL_BOOKMARKS = ['tc-thirukkural-ethics', 'ma-dravidian-engineering'];
const INITIAL_RECENT = ['ic-pluralism-syncretism', 'fe-harvest-agrarian'];
const INITIAL_COMPLETED = ['ic-gurukula-knowledge', 'fe-harvest-agrarian'];

type LibraryStoreContextValue = {
  bookmarkedTopicIds: string[];
  recentlyViewedIds: string[];
  completedTopicIds: string[];
  selectedCategoryFilter: string;
  isBookmarked: (topicId: string) => boolean;
  isCompleted: (topicId: string) => boolean;
  toggleBookmark: (topicId: string) => void;
  toggleCompleted: (topicId: string) => void;
  recordRecentlyViewed: (topicId: string) => void;
  clearRecentlyViewed: () => void;
  setCategoryFilter: (categoryId: string) => void;
};

const LibraryStoreContext = createContext<LibraryStoreContextValue | null>(null);

export function LibraryStoreProvider({ children }: { children: ReactNode }) {
  const [bookmarkedTopicIds, setBookmarkedTopicIds] = useState<string[]>(INITIAL_BOOKMARKS);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(INITIAL_RECENT);
  const [completedTopicIds, setCompletedTopicIds] = useState<string[]>(INITIAL_COMPLETED);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  const isBookmarked = useCallback(
    (topicId: string) => bookmarkedTopicIds.includes(topicId),
    [bookmarkedTopicIds],
  );

  const isCompleted = useCallback(
    (topicId: string) => completedTopicIds.includes(topicId),
    [completedTopicIds],
  );

  const toggleBookmark = useCallback((topicId: string) => {
    setBookmarkedTopicIds((current) =>
      current.includes(topicId)
        ? current.filter((id) => id !== topicId)
        : [topicId, ...current],
    );
  }, []);

  const toggleCompleted = useCallback((topicId: string) => {
    setCompletedTopicIds((current) =>
      current.includes(topicId)
        ? current.filter((id) => id !== topicId)
        : [topicId, ...current],
    );
  }, []);

  const recordRecentlyViewed = useCallback((topicId: string) => {
    setRecentlyViewedIds((current) => {
      if (current[0] === topicId) return current;
      const filtered = current.filter((id) => id !== topicId);
      return [topicId, ...filtered].slice(0, MAX_RECENT_TOPICS);
    });
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    setRecentlyViewedIds([]);
  }, []);

  const value = useMemo<LibraryStoreContextValue>(
    () => ({
      bookmarkedTopicIds,
      recentlyViewedIds,
      completedTopicIds,
      selectedCategoryFilter,
      isBookmarked,
      isCompleted,
      toggleBookmark,
      toggleCompleted,
      recordRecentlyViewed,
      clearRecentlyViewed,
      setCategoryFilter: setSelectedCategoryFilter,
    }),
    [
      bookmarkedTopicIds,
      recentlyViewedIds,
      completedTopicIds,
      selectedCategoryFilter,
      isBookmarked,
      isCompleted,
      toggleBookmark,
      toggleCompleted,
      recordRecentlyViewed,
      clearRecentlyViewed,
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
