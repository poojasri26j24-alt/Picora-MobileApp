import { useLocalSearchParams } from 'expo-router';

import { TopicDetailScreen } from '@/screens';

export default function TopicDetailRoute() {
  const { topicId } = useLocalSearchParams<{ topicId: string }>();

  return <TopicDetailScreen topicId={topicId ?? ''} />;
}
