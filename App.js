import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { colors } from './src/constants/theme';
import { TaskProvider } from './src/state/TaskProvider';
import { VoiceProvider } from './src/voice/VoiceProvider';
import { AudioCaptureProvider } from './src/audio/AudioCaptureProvider';
import { MeetingProvider } from './src/meetings/MeetingProvider';
import { NotificationProvider } from './src/notifications/NotificationProvider';
import { ProfileSettingsProvider } from './src/profile/ProfileSettingsProvider';

const navigationTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.background, card: colors.white, primary: colors.primary, text: colors.text, border: colors.border },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <ProfileSettingsProvider>
       <NotificationProvider>
        <TaskProvider>
          <AudioCaptureProvider>
            <VoiceProvider>
              <MeetingProvider>
                <NavigationContainer theme={navigationTheme}>
                  <StatusBar style="auto" />
                  <AppNavigator />
                </NavigationContainer>
              </MeetingProvider>
            </VoiceProvider>
          </AudioCaptureProvider>
        </TaskProvider>
       </NotificationProvider>
      </ProfileSettingsProvider>
    </SafeAreaProvider>
  );
}
