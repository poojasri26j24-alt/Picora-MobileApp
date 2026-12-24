import { useLocalSearchParams } from 'expo-router';

import { CategoryDetailScreen } from '@/screens';

export default function CategoryDetailRoute() {
  const { categoryId, topicId } = useLocalSearchParams<{
    categoryId: string;
    topicId?: string;
  }>();

  return <CategoryDetailScreen categoryId={categoryId ?? ''} initialTopicId={topicId} />;
}
