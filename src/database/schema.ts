/**
 * SQLite Schema for QUIZORA local persistent storage.
 * Tables: user_profiles, categories, topics, questions, quiz_attempts,
 * answers, bookmarks, completed_topics, challenges, achievements, settings,
 * plus topic_interactions (likes & recent views).
 */
export const DB_NAME = 'quizora.db';
export const DB_VERSION = 2;

export const DB_TABLES = {
  userProfiles: 'user_profiles',
  categories: 'categories',
  topics: 'topics',
  questions: 'questions',
  quizAttempts: 'quiz_attempts',
  answers: 'answers',
  bookmarks: 'bookmarks',
  completedTopics: 'completed_topics',
  challenges: 'challenges',
  achievements: 'achievements',
  settings: 'settings',
  topicInteractions: 'topic_interactions',
} as const;

export const INITIAL_SCHEMA_SQL = [
  `CREATE TABLE IF NOT EXISTS ${DB_TABLES.userProfiles} (
    id INTEGER PRIMARY KEY NOT NULL,
    display_name TEXT NOT NULL,
    email TEXT NOT NULL,
    avatar_color TEXT NOT NULL,
    initials TEXT NOT NULL,
    total_points INTEGER NOT NULL DEFAULT 0,
    streak_days INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS ${DB_TABLES.categories} (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    tint TEXT NOT NULL,
    total_quizzes INTEGER NOT NULL DEFAULT 0,
    completed_quizzes INTEGER NOT NULL DEFAULT 0
  );`,
  `CREATE TABLE IF NOT EXISTS ${DB_TABLES.topics} (
    id TEXT PRIMARY KEY NOT NULL,
    category_id TEXT NOT NULL,
    title TEXT NOT NULL,
    level TEXT NOT NULL,
    reading_minutes INTEGER NOT NULL,
    introduction TEXT NOT NULL,
    important_facts_json TEXT NOT NULL,
    examples_json TEXT NOT NULL,
    interesting_information TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS ${DB_TABLES.questions} (
    id TEXT PRIMARY KEY NOT NULL,
    category_id TEXT NOT NULL,
    topic_id TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    question TEXT NOT NULL,
    options_json TEXT NOT NULL,
    correct_index INTEGER NOT NULL,
    explanation TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS ${DB_TABLES.quizAttempts} (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    category_id TEXT NOT NULL,
    category_name TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    score INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    incorrect_count INTEGER NOT NULL,
    accuracy_percent INTEGER NOT NULL,
    xp_earned INTEGER NOT NULL,
    time_taken_seconds INTEGER NOT NULL,
    is_challenge INTEGER NOT NULL DEFAULT 0,
    completed_at TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS ${DB_TABLES.answers} (
    id TEXT PRIMARY KEY NOT NULL,
    attempt_id TEXT NOT NULL,
    question_id TEXT NOT NULL,
    selected_index INTEGER NOT NULL,
    correct_index INTEGER NOT NULL,
    is_correct INTEGER NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS ${DB_TABLES.bookmarks} (
    topic_id TEXT PRIMARY KEY NOT NULL,
    created_at TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS ${DB_TABLES.completedTopics} (
    topic_id TEXT PRIMARY KEY NOT NULL,
    completed_at TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS ${DB_TABLES.challenges} (
    challenge_id TEXT PRIMARY KEY NOT NULL,
    score INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    accuracy_percent INTEGER NOT NULL,
    xp_awarded INTEGER NOT NULL,
    time_taken_seconds INTEGER NOT NULL,
    completed_at TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS ${DB_TABLES.achievements} (
    id TEXT PRIMARY KEY NOT NULL,
    unlocked INTEGER NOT NULL DEFAULT 0,
    unlocked_at TEXT
  );`,
  `CREATE TABLE IF NOT EXISTS ${DB_TABLES.settings} (
    id INTEGER PRIMARY KEY NOT NULL,
    theme_mode TEXT NOT NULL DEFAULT 'system',
    sound_effects INTEGER NOT NULL DEFAULT 1,
    tactile_feedback INTEGER NOT NULL DEFAULT 1,
    daily_reminder INTEGER NOT NULL DEFAULT 1,
    streak_alerts INTEGER NOT NULL DEFAULT 1,
    achievement_alerts INTEGER NOT NULL DEFAULT 1
  );`,
  `CREATE TABLE IF NOT EXISTS ${DB_TABLES.topicInteractions} (
    topic_id TEXT NOT NULL,
    kind TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (topic_id, kind)
  );`,
] as const;
