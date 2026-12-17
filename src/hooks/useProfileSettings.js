import { useContext } from 'react';
import { ProfileSettingsContext } from '../profile/ProfileSettingsProvider';

export default function useProfileSettings() {
  const context = useContext(ProfileSettingsContext);
  if (!context) throw new Error('useProfileSettings must be used inside ProfileSettingsProvider.');
  return context;
}
