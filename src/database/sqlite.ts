import * as SQLite from 'expo-sqlite';

import {
  LEARNING_TOPICS,
  QUIZ_CATEGORIES,
  QUIZ_QUESTIONS,
} from '@/data';
import type {
  PersistedAnswerRow,
  PersistedProfile,
  PersistedSettings,
  PersistedSnapshot,
  QuizPersistenceAdapter,
} from '@/database/persistence.types';
import { DB_NAME, DB_TABLES, INITIAL_SCHEMA_SQL } from '@/database/schema';
import type { CompletedChallengeRecord, QuizHistoryEntry, ThemeMode } from '@/types';

const DEFAULT_PROFILE: PersistedProfile = {
  displayName: 'Pooja Sri',
  email: 'poojasri.26j24@kprcas.ac.in',
  avatarColor: '#5B4BFF',
  initials: 'PS',
  totalPoints: 1240,
  streakDays: 7,
};

const DEFAULT_SETTINGS: PersistedSettings = {
  themeMode: 'system',
  soundEffectsEnabled: true,
  tactileFeedbackEnabled: true,
  dailyReminderEnabled: true,
  streakAlertsEnabled: true,
  achievementAlertsEnabled: true,
};

const SEED_BOOKMARKS = ['tc-thirukkural-ethics', 'ma-dravidian-engineering'];
const SEED_COMPLETED_TOPICS = ['ic-gurukula-knowledge', 'fe-harvest-agrarian'];
const SEED_LIKED_TOPICS = ['tc-sangam-landscape', 'fe-light-renewal'];
const SEED_RECENT_TOPICS = ['ic-pluralism-syncretism', 'fe-harvest-agrarian'];
const SEED_HISTORY: QuizHistoryEntry[] = [
  {
    id: 'hist-1',
    title: 'Tamil Culture & Sangam Classics',
    categoryId: 'tamil-culture',
    categoryName: 'Tamil Culture',
    difficulty: 'Moderate',
    score: 9,
    totalQuestions: 10,
    incorrectCount: 1,
    accuracyPercent: 90,
    xpEarned: 130,
    timeTakenSeconds: 142,
    completedAt: '2026-12-24T10:15:00.000Z',
  },
  {
    id: 'hist-2',
    title: 'Monuments & Temple Wonders',
    categoryId: 'monuments-architecture',
    categoryName: 'Monuments & Architecture',
    difficulty: 'Hard',
    score: 8,
    totalQuestions: 10,
    incorrectCount: 2,
    accuracyPercent: 80,
    xpEarned: 144,
    timeTakenSeconds: 168,
    completedAt: '2026-12-23T17:40:00.000Z',
  },
  {
    id: 'hist-3',
    title: 'Festivals of India & Light',
    categoryId: 'festivals',
    categoryName: 'Festivals',
    difficulty: 'Easy',
    score: 9,
    totalQuestions: 10,
    incorrectCount: 1,
    accuracyPercent: 90,
    xpEarned: 90,
    timeTakenSeconds: 112,
    completedAt: '2026-12-22T15:10:00.000Z',
  },
  {
    id: 'hist-4',
    title: 'Cultural Pluralism & Syncretism',
    categoryId: 'indian-culture',
    categoryName: 'Indian Culture',
    difficulty: 'Moderate',
    score: 7,
    totalQuestions: 10,
    incorrectCount: 3,
    accuracyPercent: 70,
    xpEarned: 110,
    timeTakenSeconds: 155,
    completedAt: '2026-12-21T11:20:00.000Z',
  },
];

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
let initPromise: Promise<PersistedSnapshot> | null = null;

async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(DB_NAME);
  }
  return dbPromise;
}

async function seedCatalogIfNeeded(db: SQLite.SQLiteDatabase): Promise<void> {
  const existingProfile = await db.getFirstAsync<{ id: number }>(
    `SELECT id FROM ${DB_TABLES.userProfiles} WHERE id = 1`,
  );

  await db.withTransactionAsync(async () => {
    for (const cat of QUIZ_CATEGORIES) {
      await db.runAsync(
        `INSERT OR IGNORE INTO ${DB_TABLES.categories} (id, name, description, tint, total_quizzes, completed_quizzes) VALUES (?, ?, ?, ?, ?, ?)`,
        [cat.id, cat.name, cat.description, cat.tint, cat.totalQuizzes, cat.completedQuizzes],
      );
    }

    for (const topic of LEARNING_TOPICS) {
      await db.runAsync(
        `INSERT OR IGNORE INTO ${DB_TABLES.topics} (id, category_id, title, level, reading_minutes, introduction, important_facts_json, examples_json, interesting_information) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          topic.id,
          topic.categoryId,
          topic.title,
          topic.level,
          topic.readingMinutes,
          topic.introduction,
          JSON.stringify(topic.importantFacts),
          JSON.stringify(topic.examples),
          topic.interestingInformation,
        ],
      );
    }

    for (const q of QUIZ_QUESTIONS) {
      await db.runAsync(
        `INSERT OR IGNORE INTO ${DB_TABLES.questions} (id, category_id, topic_id, difficulty, question, options_json, correct_index, explanation) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          q.id,
          q.categoryId,
          q.topicId,
          q.difficulty,
          q.question,
          JSON.stringify(q.options),
          q.correctIndex,
          q.explanation,
        ],
      );
    }

    if (!existingProfile) {
      const now = new Date().toISOString();
      await db.runAsync(
        `INSERT INTO ${DB_TABLES.userProfiles} (id, display_name, email, avatar_color, initials, total_points, streak_days, updated_at) VALUES (1, ?, ?, ?, ?, ?, ?, ?)`,
        [
          DEFAULT_PROFILE.displayName,
          DEFAULT_PROFILE.email,
          DEFAULT_PROFILE.avatarColor,
          DEFAULT_PROFILE.initials,
          DEFAULT_PROFILE.totalPoints,
          DEFAULT_PROFILE.streakDays,
          now,
        ],
      );

      await db.runAsync(
        `INSERT OR IGNORE INTO ${DB_TABLES.settings} (id, theme_mode, sound_effects, tactile_feedback, daily_reminder, streak_alerts, achievement_alerts) VALUES (1, ?, 1, 1, 1, 1, 1)`,
        [DEFAULT_SETTINGS.themeMode],
      );

      for (const topicId of SEED_BOOKMARKS) {
        await db.runAsync(
          `INSERT OR IGNORE INTO ${DB_TABLES.bookmarks} (topic_id, created_at) VALUES (?, ?)`,
          [topicId, now],
        );
      }

      for (const topicId of SEED_COMPLETED_TOPICS) {
        await db.runAsync(
          `INSERT OR IGNORE INTO ${DB_TABLES.completedTopics} (topic_id, completed_at) VALUES (?, ?)`,
          [topicId, now],
        );
      }

      for (const topicId of SEED_LIKED_TOPICS) {
        await db.runAsync(
          `INSERT OR IGNORE INTO ${DB_TABLES.topicInteractions} (topic_id, kind, updated_at) VALUES (?, 'liked', ?)`,
          [topicId, now],
        );
      }

      for (const topicId of SEED_RECENT_TOPICS) {
        await db.runAsync(
          `INSERT OR IGNORE INTO ${DB_TABLES.topicInteractions} (topic_id, kind, updated_at) VALUES (?, 'recent', ?)`,
          [topicId, now],
        );
      }

      for (const entry of SEED_HISTORY) {
        await db.runAsync(
          `INSERT OR IGNORE INTO ${DB_TABLES.quizAttempts} (id, title, category_id, category_name, difficulty, score, total_questions, incorrect_count, accuracy_percent, xp_earned, time_taken_seconds, is_challenge, completed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            entry.id,
            entry.title,
            entry.categoryId,
            entry.categoryName,
            entry.difficulty,
            entry.score,
            entry.totalQuestions,
            entry.incorrectCount,
            entry.accuracyPercent,
            entry.xpEarned,
            entry.timeTakenSeconds,
            entry.isChallenge ? 1 : 0,
            entry.completedAt,
          ],
        );
      }
    }
  });
}

async function readSnapshot(db: SQLite.SQLiteDatabase): Promise<PersistedSnapshot> {
  const profileRow = await db.getFirstAsync<{
    display_name: string;
    email: string;
    avatar_color: string;
    initials: string;
    total_points: number;
    streak_days: number;
  }>(`SELECT display_name, email, avatar_color, initials, total_points, streak_days FROM ${DB_TABLES.userProfiles} WHERE id = 1`);

  const settingsRow = await db.getFirstAsync<{
    theme_mode: string;
    sound_effects: number;
    tactile_feedback: number;
    daily_reminder: number;
    streak_alerts: number;
    achievement_alerts: number;
  }>(`SELECT theme_mode, sound_effects, tactile_feedback, daily_reminder, streak_alerts, achievement_alerts FROM ${DB_TABLES.settings} WHERE id = 1`);

  const bookmarkRows = await db.getAllAsync<{ topic_id: string }>(
    `SELECT topic_id FROM ${DB_TABLES.bookmarks} ORDER BY created_at DESC`,
  );
  const completedTopicRows = await db.getAllAsync<{ topic_id: string }>(
    `SELECT topic_id FROM ${DB_TABLES.completedTopics} ORDER BY completed_at DESC`,
  );
  const likedRows = await db.getAllAsync<{ topic_id: string }>(
    `SELECT topic_id FROM ${DB_TABLES.topicInteractions} WHERE kind = 'liked' ORDER BY updated_at DESC`,
  );
  const recentRows = await db.getAllAsync<{ topic_id: string }>(
    `SELECT topic_id FROM ${DB_TABLES.topicInteractions} WHERE kind = 'recent' ORDER BY updated_at DESC LIMIT 6`,
  );

  const attemptRows = await db.getAllAsync<{
    id: string;
    title: string;
    category_id: string;
    category_name: string;
    difficulty: 'Easy' | 'Moderate' | 'Hard';
    score: number;
    total_questions: number;
    incorrect_count: number;
    accuracy_percent: number;
    xp_earned: number;
    time_taken_seconds: number;
    is_challenge: number;
    completed_at: string;
  }>(`SELECT * FROM ${DB_TABLES.quizAttempts} ORDER BY completed_at DESC`);

  const challengeRows = await db.getAllAsync<{
    challenge_id: string;
    score: number;
    total_questions: number;
    accuracy_percent: number;
    xp_awarded: number;
    time_taken_seconds: number;
    completed_at: string;
  }>(`SELECT * FROM ${DB_TABLES.challenges}`);

  const achievementRows = await db.getAllAsync<{ id: string; unlocked: number }>(
    `SELECT id, unlocked FROM ${DB_TABLES.achievements} WHERE unlocked = 1`,
  );

  const completedChallenges: Record<string, CompletedChallengeRecord> = {};
  for (const row of challengeRows) {
    completedChallenges[row.challenge_id] = {
      challengeId: row.challenge_id,
      score: row.score,
      totalQuestions: row.total_questions,
      accuracyPercent: row.accuracy_percent,
      xpAwarded: row.xp_awarded,
      timeTakenSeconds: row.time_taken_seconds,
      completedAt: row.completed_at,
    };
  }

  return {
    profile: profileRow
      ? {
          displayName: profileRow.display_name,
          email: profileRow.email,
          avatarColor: profileRow.avatar_color,
          initials: profileRow.initials,
          totalPoints: profileRow.total_points,
          streakDays: profileRow.streak_days,
        }
      : DEFAULT_PROFILE,
    settings: settingsRow
      ? {
          themeMode: (settingsRow.theme_mode as ThemeMode) || 'system',
          soundEffectsEnabled: Boolean(settingsRow.sound_effects),
          tactileFeedbackEnabled: Boolean(settingsRow.tactile_feedback),
          dailyReminderEnabled: Boolean(settingsRow.daily_reminder),
          streakAlertsEnabled: Boolean(settingsRow.streak_alerts),
          achievementAlertsEnabled: Boolean(settingsRow.achievement_alerts),
        }
      : DEFAULT_SETTINGS,
    bookmarkedTopicIds: bookmarkRows.map((r) => r.topic_id),
    completedTopicIds: completedTopicRows.map((r) => r.topic_id),
    likedTopicIds: likedRows.map((r) => r.topic_id),
    recentlyViewedIds: recentRows.map((r) => r.topic_id),
    quizHistory: attemptRows.map((row) => ({
      id: row.id,
      title: row.title,
      categoryId: row.category_id,
      categoryName: row.category_name,
      difficulty: row.difficulty,
      score: row.score,
      totalQuestions: row.total_questions,
      incorrectCount: row.incorrect_count,
      accuracyPercent: row.accuracy_percent,
      xpEarned: row.xp_earned,
      timeTakenSeconds: row.time_taken_seconds,
      isChallenge: Boolean(row.is_challenge),
      completedAt: row.completed_at,
    })),
    completedChallenges,
    unlockedAchievementIds: achievementRows.map((r) => r.id),
  };
}

export const persistence: QuizPersistenceAdapter = {
  async initialize(): Promise<PersistedSnapshot> {
    if (!initPromise) {
      initPromise = (async () => {
        const db = await getDatabase();
        for (const sql of INITIAL_SCHEMA_SQL) {
          await db.execAsync(sql);
        }
        await seedCatalogIfNeeded(db);
        return readSnapshot(db);
      })();
    }
    return initPromise;
  },

  async saveProfileInfo(updates) {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE ${DB_TABLES.userProfiles} SET display_name = ?, email = ?, avatar_color = ?, initials = ?, updated_at = ? WHERE id = 1`,
      [
        updates.displayName,
        updates.email,
        updates.avatarColor,
        updates.initials,
        new Date().toISOString(),
      ],
    );
  },

  async savePointsAndStreak(totalPoints, streakDays) {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE ${DB_TABLES.userProfiles} SET total_points = ?, streak_days = ?, updated_at = ? WHERE id = 1`,
      [totalPoints, streakDays, new Date().toISOString()],
    );
  },

  async saveSettings(settings) {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE ${DB_TABLES.settings} SET theme_mode = ?, sound_effects = ?, tactile_feedback = ?, daily_reminder = ?, streak_alerts = ?, achievement_alerts = ? WHERE id = 1`,
      [
        settings.themeMode,
        settings.soundEffectsEnabled ? 1 : 0,
        settings.tactileFeedbackEnabled ? 1 : 0,
        settings.dailyReminderEnabled ? 1 : 0,
        settings.streakAlertsEnabled ? 1 : 0,
        settings.achievementAlertsEnabled ? 1 : 0,
      ],
    );
  },

  async setBookmarked(topicId, bookmarked) {
    const db = await getDatabase();
    if (bookmarked) {
      await db.runAsync(
        `INSERT OR REPLACE INTO ${DB_TABLES.bookmarks} (topic_id, created_at) VALUES (?, ?)`,
        [topicId, new Date().toISOString()],
      );
    } else {
      await db.runAsync(`DELETE FROM ${DB_TABLES.bookmarks} WHERE topic_id = ?`, [topicId]);
    }
  },

  async clearBookmarks() {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM ${DB_TABLES.bookmarks}`);
  },

  async setTopicCompleted(topicId, completed) {
    const db = await getDatabase();
    if (completed) {
      await db.runAsync(
        `INSERT OR REPLACE INTO ${DB_TABLES.completedTopics} (topic_id, completed_at) VALUES (?, ?)`,
        [topicId, new Date().toISOString()],
      );
    } else {
      await db.runAsync(`DELETE FROM ${DB_TABLES.completedTopics} WHERE topic_id = ?`, [topicId]);
    }
  },

  async setTopicLiked(topicId, liked) {
    const db = await getDatabase();
    if (liked) {
      await db.runAsync(
        `INSERT OR REPLACE INTO ${DB_TABLES.topicInteractions} (topic_id, kind, updated_at) VALUES (?, 'liked', ?)`,
        [topicId, new Date().toISOString()],
      );
    } else {
      await db.runAsync(
        `DELETE FROM ${DB_TABLES.topicInteractions} WHERE topic_id = ? AND kind = 'liked'`,
        [topicId],
      );
    }
  },

  async recordRecentTopic(topicId) {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT OR REPLACE INTO ${DB_TABLES.topicInteractions} (topic_id, kind, updated_at) VALUES (?, 'recent', ?)`,
      [topicId, new Date().toISOString()],
    );
  },

  async clearRecentTopics() {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM ${DB_TABLES.topicInteractions} WHERE kind = 'recent'`);
  },

  async saveQuizAttemptWithAnswers(entry: QuizHistoryEntry, answers: PersistedAnswerRow[]) {
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `INSERT OR REPLACE INTO ${DB_TABLES.quizAttempts} (id, title, category_id, category_name, difficulty, score, total_questions, incorrect_count, accuracy_percent, xp_earned, time_taken_seconds, is_challenge, completed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          entry.id,
          entry.title,
          entry.categoryId,
          entry.categoryName,
          entry.difficulty,
          entry.score,
          entry.totalQuestions,
          entry.incorrectCount,
          entry.accuracyPercent,
          entry.xpEarned,
          entry.timeTakenSeconds,
          entry.isChallenge ? 1 : 0,
          entry.completedAt,
        ],
      );

      for (const ans of answers) {
        await db.runAsync(
          `INSERT OR REPLACE INTO ${DB_TABLES.answers} (id, attempt_id, question_id, selected_index, correct_index, is_correct) VALUES (?, ?, ?, ?, ?, ?)`,
          [
            `${entry.id}:${ans.questionId}`,
            entry.id,
            ans.questionId,
            ans.selectedIndex,
            ans.correctIndex,
            ans.isCorrect ? 1 : 0,
          ],
        );
      }
    });
  },

  async saveCompletedChallenge(record) {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT OR IGNORE INTO ${DB_TABLES.challenges} (challenge_id, score, total_questions, accuracy_percent, xp_awarded, time_taken_seconds, completed_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        record.challengeId,
        record.score,
        record.totalQuestions,
        record.accuracyPercent,
        record.xpAwarded,
        record.timeTakenSeconds,
        record.completedAt,
      ],
    );
  },

  async syncUnlockedAchievements(unlockedIds) {
    const db = await getDatabase();
    const now = new Date().toISOString();
    for (const id of unlockedIds) {
      await db.runAsync(
        `INSERT OR IGNORE INTO ${DB_TABLES.achievements} (id, unlocked, unlocked_at) VALUES (?, 1, ?)`,
        [id, now],
      );
    }
  },

  async resetProgress() {
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `UPDATE ${DB_TABLES.userProfiles} SET total_points = 0, streak_days = 0, updated_at = ? WHERE id = 1`,
        [new Date().toISOString()],
      );
      await db.runAsync(`DELETE FROM ${DB_TABLES.quizAttempts}`);
      await db.runAsync(`DELETE FROM ${DB_TABLES.answers}`);
      await db.runAsync(`DELETE FROM ${DB_TABLES.challenges}`);
      await db.runAsync(`DELETE FROM ${DB_TABLES.achievements}`);
    });
  },

  async resetLibraryProgress() {
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      await db.runAsync(`DELETE FROM ${DB_TABLES.completedTopics}`);
      await db.runAsync(`DELETE FROM ${DB_TABLES.topicInteractions} WHERE kind = 'recent'`);
    });
  },
};
