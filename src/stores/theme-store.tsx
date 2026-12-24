import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { Colors, type ColorPalette } from '@/constants';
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
  const [mode, setMode] = useState<ThemeMode>('system');

  const resolvedScheme: ResolvedColorScheme =
    mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;

  const isDark = resolvedScheme === 'dark';

  const toggleTheme = useCallback(() => {
    setMode((current) => {
      const active: ResolvedColorScheme =
        current === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : current;
      return active === 'dark' ? 'light' : 'dark';
    });
  }, [systemScheme]);

  const value = useMemo<ThemeStoreContextValue>(
    () => ({
      mode,
      resolvedScheme,
      isDark,
      colors: Colors[resolvedScheme],
      setMode,
      toggleTheme,
    }),
    [mode, resolvedScheme, isDark, toggleTheme],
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
