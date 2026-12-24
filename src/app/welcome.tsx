import { router } from 'expo-router';

import { WelcomeScreen } from '@/screens';

export default function WelcomeRoute() {
  return (
    <WelcomeScreen
      onGetStarted={() => router.replace('/')}
      onExploreTopics={() => router.replace('/explore')}
    />
  );
}
