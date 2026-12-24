import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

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
  const [soundEffectsEnabled, setSoundEffectsEnabled] = useState(true);
  const [tactileFeedbackEnabled, setTactileFeedbackEnabled] = useState(true);
  const [dailyReminderEnabled, setDailyReminderEnabled] = useState(true);
  const [streakAlertsEnabled, setStreakAlertsEnabled] = useState(true);
  const [achievementAlertsEnabled, setAchievementAlertsEnabled] = useState(true);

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
