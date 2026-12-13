# AI Voice Task Manager

JavaScript Expo React Native application with a reusable productivity UI foundation.

## Requirements

- Node.js 20.19.5 or newer in the Node 20 line
- npm
- Expo Go on an Android device, or an Android emulator with Android Studio

## Run on Android

1. Install dependencies with `npm install`.
2. Start Expo with `npm run android` (or `npx expo start` and press `a`).
3. Use the Android emulator, or scan the Expo QR code with Expo Go on a device on the same network.

For a device on a network that blocks local discovery, use `npx expo start --tunnel`.

## Project layout

```text
src/
  components/   Shared headers, buttons, fields, badges, cards, and states
  constants/    Theme tokens and presentation data
  hooks/        Reusable React hooks
  navigation/   Bottom tab navigation
  screens/      Home, tasks, insights, and profile screens
  services/     API and platform service modules
assets/         App images and other static assets
```

The dashboard and task examples use local presentation data. Voice capture, persistence, accounts, and backend services are not connected yet.

# ai-voice-task-manager

AI-powered voice task management application
