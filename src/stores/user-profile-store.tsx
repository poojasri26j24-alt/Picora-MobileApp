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

export const AVATAR_COLORS = [
  '#5B4BFF',
  '#E11D48',
  '#059669',
  '#D97706',
  '#2563EB',
  '#7C3AED',
] as const;

export type UserProfile = {
  displayName: string;
  email: string;
  avatarColor: string;
  initials: string;
};

type UserProfileContextValue = {
  profile: UserProfile;
  updateProfile: (updates: {
    displayName: string;
    email: string;
    avatarColor: string;
  }) => void;
};

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'QZ';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const INITIAL_PROFILE: UserProfile = {
  displayName: 'Pooja Sri',
  email: 'poojasri.26j24@kprcas.ac.in',
  avatarColor: AVATAR_COLORS[0],
  initials: 'PS',
};

const UserProfileContext = createContext<UserProfileContextValue | null>(null);

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);

  useEffect(() => {
    let active = true;
    persistence
      .initialize()
      .then((snapshot) => {
        if (!active) return;
        setProfile({
          displayName: snapshot.profile.displayName,
          email: snapshot.profile.email,
          avatarColor: snapshot.profile.avatarColor,
          initials: snapshot.profile.initials,
        });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const updateProfile = useCallback(
    (updates: { displayName: string; email: string; avatarColor: string }) => {
      const cleanName = updates.displayName.trim() || INITIAL_PROFILE.displayName;
      const cleanEmail = updates.email.trim() || INITIAL_PROFILE.email;
      const initials = computeInitials(cleanName);
      setProfile({
        displayName: cleanName,
        email: cleanEmail,
        avatarColor: updates.avatarColor,
        initials,
      });
      persistence
        .saveProfileInfo({
          displayName: cleanName,
          email: cleanEmail,
          avatarColor: updates.avatarColor,
          initials,
        })
        .catch(() => undefined);
    },
    [],
  );

  const value = useMemo<UserProfileContextValue>(
    () => ({ profile, updateProfile }),
    [profile, updateProfile],
  );

  return (
    <UserProfileContext.Provider value={value}>{children}</UserProfileContext.Provider>
  );
}

export function useUserProfile(): UserProfileContextValue {
  const context = useContext(UserProfileContext);
  if (!context) {
    throw new Error('useUserProfile must be used inside UserProfileProvider.');
  }
  return context;
}
