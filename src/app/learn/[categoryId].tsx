import { useLocalSearchParams } from 'expo-router';

import { CategoryDetailScreen } from '@/screens';

export default function CategoryDetailRoute() {
  const { categoryId } = useLocalSearchParams<{ categoryId: string }>();

  return <CategoryDetailScreen categoryId={categoryId ?? ''} />;
}
