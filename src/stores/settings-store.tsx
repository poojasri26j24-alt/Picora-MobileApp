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
import { useAppTheme } from '@/stores/theme-store';

type SettingsStoreContextValue = {
  soundEffectsEnabled: boolean;
  tactileFeedbackEnabled: boolean;
  dailyReminderEnabled: boolean;
  streakAlertsEnabled: boolean;
  achievementAlertsEnabled: boolean;
  setSoundEffectsEnabled: (enabled: boolean) => void;
  setTactileFeedbackEnabled: (enabled: boolean) => void;
  setDailyReminderEnabled: (enabled: boolean) => void;
  setStreakAlertsEnabled: (enabled: boolean) => void;
  setAchievementAlertsEnabled: (enabled: boolean) => void;
};

const SettingsStoreContext = createContext<SettingsStoreContextValue | null>(null);

export function SettingsStoreProvider({ children }: { children: ReactNode }) {
  const { mode } = useAppTheme();
  const [soundEffectsEnabled, setSoundEffectsState] = useState(true);
  const [tactileFeedbackEnabled, setTactileFeedbackState] = useState(true);
  const [dailyReminderEnabled, setDailyReminderState] = useState(true);
  const [streakAlertsEnabled, setStreakAlertsState] = useState(true);
  const [achievementAlertsEnabled, setAchievementAlertsState] = useState(true);

  useEffect(() => {
    let active = true;
    persistence
      .initialize()
      .then((snapshot) => {
        if (!active) return;
        setSoundEffectsState(snapshot.settings.soundEffectsEnabled);
        setTactileFeedbackState(snapshot.settings.tactileFeedbackEnabled);
        setDailyReminderState(snapshot.settings.dailyReminderEnabled);
        setStreakAlertsState(snapshot.settings.streakAlertsEnabled);
        setAchievementAlertsState(snapshot.settings.achievementAlertsEnabled);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const persistCurrent = useCallback(
    (patch: {
      soundEffectsEnabled?: boolean;
      tactileFeedbackEnabled?: boolean;
      dailyReminderEnabled?: boolean;
      streakAlertsEnabled?: boolean;
      achievementAlertsEnabled?: boolean;
    }) => {
      persistence
        .saveSettings({
          themeMode: mode,
          soundEffectsEnabled: patch.soundEffectsEnabled ?? soundEffectsEnabled,
          tactileFeedbackEnabled: patch.tactileFeedbackEnabled ?? tactileFeedbackEnabled,
          dailyReminderEnabled: patch.dailyReminderEnabled ?? dailyReminderEnabled,
          streakAlertsEnabled: patch.streakAlertsEnabled ?? streakAlertsEnabled,
          achievementAlertsEnabled: patch.achievementAlertsEnabled ?? achievementAlertsEnabled,
        })
        .catch(() => undefined);
    },
    [
      achievementAlertsEnabled,
      dailyReminderEnabled,
      mode,
      soundEffectsEnabled,
      streakAlertsEnabled,
      tactileFeedbackEnabled,
    ],
  );

  const setSoundEffectsEnabled = useCallback(
    (enabled: boolean) => {
      setSoundEffectsState(enabled);
      persistCurrent({ soundEffectsEnabled: enabled });
    },
    [persistCurrent],
  );

  const setTactileFeedbackEnabled = useCallback(
    (enabled: boolean) => {
      setTactileFeedbackState(enabled);
      persistCurrent({ tactileFeedbackEnabled: enabled });
    },
    [persistCurrent],
  );

  const setDailyReminderEnabled = useCallback(
    (enabled: boolean) => {
      setDailyReminderState(enabled);
      persistCurrent({ dailyReminderEnabled: enabled });
    },
    [persistCurrent],
  );

  const setStreakAlertsEnabled = useCallback(
    (enabled: boolean) => {
      setStreakAlertsState(enabled);
      persistCurrent({ streakAlertsEnabled: enabled });
    },
    [persistCurrent],
  );

  const setAchievementAlertsEnabled = useCallback(
    (enabled: boolean) => {
      setAchievementAlertsState(enabled);
      persistCurrent({ achievementAlertsEnabled: enabled });
    },
    [persistCurrent],
  );

  const value = useMemo<SettingsStoreContextValue>(
    () => ({
      soundEffectsEnabled,
      tactileFeedbackEnabled,
      dailyReminderEnabled,
      streakAlertsEnabled,
      achievementAlertsEnabled,
      setSoundEffectsEnabled,
      setTactileFeedbackEnabled,
      setDailyReminderEnabled,
      setStreakAlertsEnabled,
      setAchievementAlertsEnabled,
    }),
    [
      soundEffectsEnabled,
      tactileFeedbackEnabled,
      dailyReminderEnabled,
      streakAlertsEnabled,
      achievementAlertsEnabled,
      setSoundEffectsEnabled,
      setTactileFeedbackEnabled,
      setDailyReminderEnabled,
      setStreakAlertsEnabled,
      setAchievementAlertsEnabled,
    ],
  );

  return (
    <SettingsStoreContext.Provider value={value}>{children}</SettingsStoreContext.Provider>
  );
}

export function useSettingsStore(): SettingsStoreContextValue {
  const context = useContext(SettingsStoreContext);
  if (!context) {
    throw new Error('useSettingsStore must be used inside SettingsStoreProvider.');
  }
  return context;
}
