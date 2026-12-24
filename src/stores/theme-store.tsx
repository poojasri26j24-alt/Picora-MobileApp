import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { Colors, type ColorPalette } from '@/constants';
import { persistence } from '@/database';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { ResolvedColorScheme, ThemeMode } from '@/types';

type ThemeStoreContextValue = {
  mode: ThemeMode;
  resolvedScheme: ResolvedColorScheme;
  isDark: boolean;
  colors: ColorPalette;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
};

const ThemeStoreContext = createContext<ThemeStoreContextValue | null>(null);

export function ThemeStoreProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const snapshotRef = useRef<{
    soundEffectsEnabled: boolean;
    tactileFeedbackEnabled: boolean;
    dailyReminderEnabled: boolean;
    streakAlertsEnabled: boolean;
    achievementAlertsEnabled: boolean;
  } | null>(null);

  useEffect(() => {
    let active = true;
    persistence
      .initialize()
      .then((snapshot) => {
        if (!active) return;
        snapshotRef.current = snapshot.settings;
        setModeState(snapshot.settings.themeMode);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const setMode = useCallback((nextMode: ThemeMode) => {
    setModeState(nextMode);
    persistence
      .initialize()
      .then((snapshot) => {
        const base = snapshotRef.current ?? snapshot.settings;
        const updated = { ...base, themeMode: nextMode };
        snapshotRef.current = updated;
        return persistence.saveSettings(updated);
      })
      .catch(() => undefined);
  }, []);

  const resolvedScheme: ResolvedColorScheme =
    mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;

  const isDark = resolvedScheme === 'dark';

  const toggleTheme = useCallback(() => {
    const active: ResolvedColorScheme =
      mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;
    setMode(active === 'dark' ? 'light' : 'dark');
  }, [mode, setMode, systemScheme]);

  const value = useMemo<ThemeStoreContextValue>(
    () => ({
      mode,
      resolvedScheme,
      isDark,
      colors: Colors[resolvedScheme],
      setMode,
      toggleTheme,
    }),
    [mode, resolvedScheme, isDark, setMode, toggleTheme],
  );

  return <ThemeStoreContext.Provider value={value}>{children}</ThemeStoreContext.Provider>;
}

export function useAppTheme(): ThemeStoreContextValue {
  const context = useContext(ThemeStoreContext);
  const systemScheme = useColorScheme();

  if (context) {
    return context;
  }

  const resolvedScheme: ResolvedColorScheme = systemScheme === 'dark' ? 'dark' : 'light';
  return {
    mode: 'system',
    resolvedScheme,
    isDark: resolvedScheme === 'dark',
    colors: Colors[resolvedScheme],
    setMode: () => undefined,
    toggleTheme: () => undefined,
  };
}
