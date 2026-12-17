import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance } from 'react-native';

const STORAGE_KEY = 'aiva.profile-settings.v1';
const initialValue = {
  profile: { fullName: 'Maya Chen', email: 'maya.chen@example.com', photoUri: null },
  preferences: {
    appLanguage: 'English', voiceLanguage: 'Auto-detect', notificationsEnabled: true,
    taskReminders: true, meetingReminders: true, completionAlerts: true,
    productivitySuggestions: true, defaultReminders: true, theme: 'Light',
  },
};

export const ProfileSettingsContext = createContext(null);

export function ProfileSettingsProvider({ children }) {
  const [profile, setProfile] = useState(initialValue.profile);
  const [preferences, setPreferences] = useState(initialValue.preferences);
  const [loaded, setLoaded] = useState(false);
  const changedDuringLoad = useRef(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (!active || !stored) return;
      const saved = JSON.parse(stored);
      if (changedDuringLoad.current) return;
      setProfile({ ...initialValue.profile, ...(saved.profile || {}) });
      setPreferences({ ...initialValue.preferences, ...(saved.preferences || {}) });
    }).catch(() => {}).finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ profile, preferences })).catch(() => {});
  }, [loaded, profile, preferences]);
  useEffect(() => {
    Appearance.setColorScheme(preferences.theme === 'System' ? null : preferences.theme.toLowerCase());
  }, [preferences.theme]);

  const updateProfile = useCallback((updates) => {
    changedDuringLoad.current = true;
    setProfile((current) => ({ ...current, ...updates }));
  }, []);
  const updatePreferences = useCallback((updates) => {
    changedDuringLoad.current = true;
    setPreferences((current) => ({ ...current, ...updates }));
  }, []);
  const value = useMemo(() => ({ profile, preferences, updateProfile, updatePreferences }), [profile, preferences, updateProfile, updatePreferences]);
  return <ProfileSettingsContext.Provider value={value}>{children}</ProfileSettingsContext.Provider>;
}
