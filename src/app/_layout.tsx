import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { AnimatedSplashOverlay } from '@/components';
import AppTabs from '@/components/app-tabs';
import { QuizStoreProvider, ThemeStoreProvider, useAppTheme } from '@/stores';

SplashScreen.preventAutoHideAsync();

function AppShell() {
  const { isDark } = useAppTheme();

  return (
    <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <AnimatedSplashOverlay />
      <AppTabs />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <ThemeStoreProvider>
      <QuizStoreProvider>
        <AppShell />
      </QuizStoreProvider>
    </ThemeStoreProvider>
  );
}
