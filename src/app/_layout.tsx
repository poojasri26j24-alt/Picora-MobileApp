import { DarkTheme, DefaultTheme, router, ThemeProvider } from 'expo-router';
import * as ExpoSplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import AppTabs from '@/components/app-tabs';
import { SplashScreen, WelcomeScreen } from '@/screens';
import {
  ChallengeStoreProvider,
  LibraryStoreProvider,
  QuizStoreProvider,
  SettingsStoreProvider,
  ThemeStoreProvider,
  UserProfileProvider,
  useAppTheme,
} from '@/stores';

ExpoSplashScreen.preventAutoHideAsync().catch(() => undefined);

type LaunchStage = 'splash' | 'welcome' | 'main';

function AppShell() {
  const { isDark } = useAppTheme();
  const [stage, setStage] = useState<LaunchStage>('splash');

  const handleSplashFinish = useCallback(() => {
    setStage('welcome');
  }, []);

  const handleGetStarted = useCallback(() => {
    setStage('main');
    router.replace('/');
  }, []);

  const handleExploreTopics = useCallback(() => {
    setStage('main');
    router.replace('/learn');
  }, []);

  return (
    <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
      <View style={styles.root}>
        <StatusBar style={stage === 'splash' || isDark ? 'light' : 'dark'} />
        <AppTabs />
        {stage !== 'main' ? (
          <WelcomeScreen
            onGetStarted={handleGetStarted}
            onExploreTopics={handleExploreTopics}
          />
        ) : null}
        {stage === 'splash' ? <SplashScreen onFinish={handleSplashFinish} /> : null}
      </View>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <ThemeStoreProvider>
      <SettingsStoreProvider>
        <UserProfileProvider>
          <ChallengeStoreProvider>
            <LibraryStoreProvider>
              <QuizStoreProvider>
                <AppShell />
              </QuizStoreProvider>
            </LibraryStoreProvider>
          </ChallengeStoreProvider>
        </UserProfileProvider>
      </SettingsStoreProvider>
    </ThemeStoreProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
