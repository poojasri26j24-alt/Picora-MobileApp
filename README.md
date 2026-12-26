# QUIZORA

**Explore Culture. Learn. Play.**

## Application Overview

- **Application Name:** QUIZORA
- **Application ID (Android Package):** `com.quizora.app`
- **EAS Project ID:** `3cdf5c0b-e753-42c7-9448-4fde6330970c`
- **Version:** `1.0.0` (`versionCode: 1`)

### Description

**QUIZORA** is an offline-first Android cultural learning and interactive quiz application built with React Native, Expo, and TypeScript. It combines structured educational reading across 10 cultural categories (20 in-depth topics with facts, examples, and cultural imagery) with an interactive quiz engine (100+ randomized questions across Easy, Moderate, and Hard levels), timed daily and topic-based challenges, instant answer explanations, performance analytics charts, bookmarks/likes/learning history, light and dark themes, and persistent local storage powered by Expo SQLite.

---

## Tech Stack Used

- **Mobile Framework:** React Native (`0.88.2`) + Expo (`~58.1.5`)
- **Language:** TypeScript (`~6.0.3`)
- **Routing & Navigation:** Expo Router (`~58.1.2`) with file-based routes (`src/app/`) and a floating bottom tab bar (`expo-router/ui`)
- **Local Persistence:** `expo-sqlite` (`~58.0.20`) with a 12-table relational schema (plus web storage fallback)
- **State Management:** React Context Providers (`ThemeStoreProvider`, `SettingsStoreProvider`, `UserProfileProvider`, `ChallengeStoreProvider`, `LibraryStoreProvider`, `QuizStoreProvider`)
- **UI, Media & Icons:** `expo-symbols` (Material Symbols / SF Symbols), `expo-image`, `expo-splash-screen`, `react-native-reanimated` (`~4.7.1`), `react-native-gesture-handler`, `react-native-safe-area-context`
- **Cloud Build & Distribution:** EAS Build (`eas.json` with `preview` Android APK profile)

---

## End Users

- **Students & Competitive Exam Aspirants:** Learners preparing for general knowledge, history, heritage, literature, and cultural studies exams with offline access.
- **Cultural Enthusiasts:** Users interested in exploring Indian Culture, Tamil Culture, World Culture, Festivals, Traditional Art & Dance, Historical Heritage, Food & Traditions, Monuments & Architecture, Languages & Literature, and Famous Personalities.
- **Educators & Self-Learners:** Readers who want structured lessons paired with instant self-assessment quizzes, score tracking, and progress analytics.

---

## Technical Flow

1. **App Initialization & Launch (`src/app/_layout.tsx`)**
   - Root layout mounts all global store providers (`ThemeStore`, `SettingsStore`, `UserProfile`, `ChallengeStore`, `LibraryStore`, `QuizStore`).
   - `persistence.initialize()` opens `quizora.db` via `expo-sqlite`, creates all 12 tables if missing, seeds initial categories, topics, questions, profile, and settings, and hydrates stores with saved data.
   - Displays the animated `SplashScreen` → `WelcomeScreen` → 5-tab main navigation (`Home`, `Learn`, `Quiz`, `Progress`, `Profile`).

2. **Centralized Expandable Content (`src/data/content-registry.ts`)**
   - `contentRegistry` serves as the single source of truth for categories, topics, and quiz questions (each question has a unique `id`, `categoryId`, `topicId`, `difficulty`, `question`, 4 `options`, `correctIndex`, and `explanation`).
   - `learningService`, `quizService`, and `analyticsService` query `contentRegistry` dynamically so new content can be added without modifying UI code.

3. **Learning, Search & Bookmarks (`src/screens/LearnScreen.tsx`, `CategoryDetailScreen.tsx`, `TopicDetailScreen.tsx`)**
   - Users browse 10 categories, search topics by keyword, filter by category, view popular/recent topics, bookmark favorites, like topics, navigate Previous/Next/Related topics, and mark topics completed.
   - `LibraryStore` updates UI state immediately and persists bookmarks, likes, recent views, and completed topics to SQLite.

4. **Quiz Selection, Interactive Session & Instant Feedback (`src/screens/QuizScreen.tsx`, `QuizSessionScreen.tsx`)**
   - Users launch Daily/Topic Challenges, Featured Quizzes (via `QuizPreviewModal`), or custom quizzes built by Category, Topic, Difficulty (`Easy`, `Moderate`, `Hard`), and Question Count (`10`, `20`, `30` based on availability).
   - `quizService.generateQuizSessionQuestions()` shuffles questions and answer options with zero repetition within an attempt.
   - Selecting an option locks that question (preventing duplicate submissions), highlights the correct answer, and shows an instant explanation. Users can jump between questions, pause/exit with confirmation, or submit early/at completion.

5. **Results, Next Steps & Automatic Progress Sync (`src/screens/QuizResultsScreen.tsx`, `ChallengeStore`, `ProgressScreen.tsx`)**
   - On submission, `QuizSessionScreen` calculates score, accuracy, time taken, and XP, blocks duplicate challenge rewards, records the attempt and answers into SQLite, and updates `totalPoints`, `streakDays`, `quizHistory`, and `achievements`.
   - `QuizResultsScreen` presents the score breakdown, performance summary, answer review (`All`, `Incorrect`, `Unanswered`), and **"What would you like to do next?"** actions (**Retry Quiz**, **Explore Quizzes**, **View Progress**, **Return Home**).
   - `HomeScreen`, `ProgressScreen` (category performance, 7-day weekly activity, score improvement trend, learning completion, quiz history), and `ProfileScreen` update automatically from the shared live stores.

---

## Project Structure

```text
QUIZORA/
├── app.json                       # Expo & Android config (package: com.quizora.app)
├── eas.json                       # EAS Build profiles (preview builds Android APK)
├── package.json                   # Dependencies & npm scripts
├── tsconfig.json                  # Strict TypeScript config with @/ aliases
├── assets/                        # App icon, splash icon, cultural images
└── src/
    ├── app/                       # Thin Expo Router route files
    │   ├── _layout.tsx            # Root providers, splash & welcome flow
    │   ├── index.tsx              # Home Dashboard tab
    │   ├── learn/                 # Learn tab, category & topic detail routes
    │   ├── quiz/                  # Quiz Hub & interactive quiz session routes
    │   ├── progress.tsx           # Progress & Performance Charts tab
    │   └── profile/               # Profile tab & Settings route
    ├── assets/                    # Typed asset registry (`AppAssets`)
    ├── components/                # Shared UI primitives & floating tab bar
    ├── constants/                 # Theme colors, spacing, typography, navigation
    ├── data/                      # Content registry, categories, topics, 100 questions, challenges
    ├── database/                  # SQLite schema, native & web persistence adapters
    ├── hooks/                     # `useQuizzes`, `useResponsive`, `useTheme`, etc.
    ├── screens/                   # Full screen components decoupled from routing
    ├── services/                  # `learningService`, `quizService`, `analyticsService`, `statsService`
    ├── stores/                    # Context providers for theme, settings, profile, challenges, library, quizzes
    ├── types/                     # Shared TypeScript types & DB interfaces
    └── utils/                     # Pure formatting, filtering & quiz helpers
```

---

## Running & Building

```powershell
cd QUIZORA
npm install        # Install dependencies
npm start          # Start Expo dev server
npm run android    # Run on connected Android device/emulator
npm run web        # Run in web browser
```

### Verification & APK Build

```powershell
npx tsc --noEmit
npx expo-doctor
npx expo export --platform android --output-dir .expo-verify-android
npx expo export --platform web --output-dir .expo-verify-web
npx eas-cli build --platform android --profile preview
```
