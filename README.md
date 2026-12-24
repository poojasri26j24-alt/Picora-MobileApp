# QUIZORA

**Smart Quizzes. Daily Mastery.**

QUIZORA is a new Android mobile application built with **React Native**, **Expo (SDK 58)**, **Expo Router**, and **TypeScript**.

> Phase 1: Project Setup & Design System (no Flutter used).

## Tech Stack

- **Framework:** React Native `0.88.2` + Expo `~58.1.5`
- **Language:** TypeScript `~6.0.3` (strict mode)
- **Navigation:** Expo Router (`src/app/`) with native tabs
- **Icons:** `expo-symbols` (Material Symbols on Android & web, SF Symbols on iOS)
- **Animations:** `react-native-reanimated`
- **Android Package ID:** `com.quizora.app`

## Project Structure

```text
QUIZORA/
├── app.json                       # Expo & Android app configuration
├── package.json                   # Dependencies & npm scripts
├── tsconfig.json                  # Strict TypeScript config with @/ aliases
├── assets/                        # App icons, splash icon, tab icons
└── src/
    ├── app/                       # Expo Router screens
    │   ├── _layout.tsx            # Root theme provider, StatusBar, splash overlay
    │   ├── index.tsx              # Home dashboard screen
    │   └── explore.tsx            # Topic tracks & Design System showcase
    ├── components/
    │   ├── animated-icon.tsx      # QUIZORA animated splash overlay
    │   ├── app-tabs.tsx           # Native bottom tabs
    │   ├── app-tabs.web.tsx       # Web tab bar
    │   └── ui/                    # Reusable design system components
    ├── constants/theme.ts         # Light/Dark tokens, Spacing, Radius, Typography
    ├── data/mock-quizzes.ts       # Phase 1 sample categories, quizzes, roadmap
    ├── hooks/                     # Theme & color-scheme hooks
    └── types/quiz.ts              # TypeScript domain types
```

## Running the App

```powershell
cd QUIZORA
npm start          # Starts Expo dev server (scan QR code in Expo Go on Android)
npm run android    # Opens on a connected Android emulator/device
npm run web        # Quick browser preview
```
