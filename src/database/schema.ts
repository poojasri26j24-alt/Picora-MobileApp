/**
 * Database schema constants for QUIZORA's local offline-first storage.
 * Ready to back with expo-sqlite or AsyncStorage in Phase 2.
 */
export const DB_NAME = 'quizora.db';
export const DB_VERSION = 1;

export const DB_TABLES = {
  categories: 'categories',
  quizzes: 'quizzes',
  attempts: 'quiz_attempts',
  userStats: 'user_stats',
} as const;

export const INITIAL_SCHEMA_SQL = [
  `CREATE TABLE IF NOT EXISTS ${DB_TABLES.categories} (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    total_quizzes INTEGER NOT NULL DEFAULT 0,
    completed_quizzes INTEGER NOT NULL DEFAULT 0
  );`,
  `CREATE TABLE IF NOT EXISTS ${DB_TABLES.attempts} (
    id TEXT PRIMARY KEY NOT NULL,
    quiz_id TEXT NOT NULL,
    score INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    xp_earned INTEGER NOT NULL,
    completed_at TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS ${DB_TABLES.userStats} (
    id INTEGER PRIMARY KEY NOT NULL,
    display_name TEXT NOT NULL,
    initials TEXT NOT NULL,
    streak_days INTEGER NOT NULL DEFAULT 0,
    total_xp INTEGER NOT NULL DEFAULT 0,
    accuracy_percent INTEGER NOT NULL DEFAULT 0,
    level INTEGER NOT NULL DEFAULT 1
  );`,
] as const;
