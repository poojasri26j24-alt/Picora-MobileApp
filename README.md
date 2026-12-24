# QUIZORA

**Smart Quizzes. Daily Mastery.**

QUIZORA is an Android mobile application built with **React Native**, **Expo (SDK 58)**, **Expo Router**, and **TypeScript** (no Flutter).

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
├── assets/                        # Static binary images, icons, splash assets
└── src/
    ├── app/                       # Thin Expo Router route entry files
    │   ├── _layout.tsx            # Root providers (Theme, QuizStore), StatusBar, splash
    │   ├── index.tsx              # Home route -> HomeScreen
    │   └── explore.tsx            # Explore route -> ExploreScreen
    ├── assets/                    # Centralized typed asset registry (`AppAssets`)
    │   └── index.ts
    ├── components/                # Reusable UI components & navigation chrome
    │   ├── animated-icon.tsx      # QUIZORA animated splash overlay
    │   ├── animated-icon.web.tsx  # Web splash stub
    │   ├── app-tabs.tsx           # Native bottom tabs
    │   ├── app-tabs.web.tsx       # Web tab bar
    │   ├── index.ts               # Component barrel export
    │   └── ui/                    # Core design system primitives
    │       ├── badge.tsx
    │       ├── button.tsx
    │       ├── card.tsx
    │       ├── index.ts
    │       ├── progress-bar.tsx
    │       ├── quiz-preview-modal.tsx
    │       └── quizora-logo.tsx
    ├── constants/                 # Design tokens (Colors, Spacing, Radius, Typography)
    │   ├── index.ts
    │   └── theme.ts
    ├── data/                      # Static seed & mock quiz datasets
    │   ├── index.ts
    │   └── mock-quizzes.ts
    ├── database/                  # Offline-first local DB schema & repository adapter
    │   ├── client.ts              # InMemoryQuizDatabase (swappable for SQLite in Phase 2)
    │   ├── index.ts
    │   └── schema.ts              # SQLite table definitions & DB constants
    ├── hooks/                     # Reusable React hooks
    │   ├── index.ts
    │   ├── use-color-scheme.ts
    │   ├── use-color-scheme.web.ts
    │   ├── use-quizzes.ts
    │   └── use-theme.ts
    ├── screens/                   # Full screen UI modules decoupled from routing
    │   ├── ExploreScreen.tsx
    │   ├── HomeScreen.tsx
    │   └── index.ts
    ├── services/                  # Business logic layer above database/data
    │   ├── index.ts
    │   ├── quiz-service.ts
    │   └── stats-service.ts
    ├── stores/                    # Global app state (Context + useReducer)
    │   ├── index.ts
    │   └── quiz-store.tsx
    ├── types/                     # Shared TypeScript interfaces & declarations
    │   ├── database.ts
    │   ├── declarations.d.ts
    │   ├── index.ts
    │   ├── navigation.ts
    │   └── quiz.ts
    └── utils/                     # Pure formatting & filtering helper functions
        ├── format.ts
        ├── index.ts
        └── quiz.ts
```

## Architecture Principles

- **Thin routes (`src/app/`)**: Files only wire Expo Router routes to `src/screens/`.
- **Centralized state (`src/stores/`)**: `QuizStoreProvider` manages filters, search, and preview modal state across screens.
- **Repository pattern (`src/database/` → `src/services/`)**: Screens and hooks never read raw storage directly, making it straightforward to plug in `expo-sqlite` or a remote API later.
- **Barrel exports (`index.ts`)**: Every major folder exposes a clean public API for maintainable imports (`@/components`, `@/screens`, `@/hooks`, `@/stores`, `@/services`, `@/database`, `@/utils`, `@/types`, `@/data`, `@/assets`).

## Running the App

```powershell
cd QUIZORA
npm start          # Starts Expo dev server (scan QR code in Expo Go on Android)
npm run android    # Opens on a connected Android emulator/device
npm run web        # Quick browser preview
```

### Verification Commands

```powershell
npx tsc --noEmit
npx expo export --platform android --output-dir .expo-verify-android
npx expo export --platform web --output-dir .expo-verify-web
```
