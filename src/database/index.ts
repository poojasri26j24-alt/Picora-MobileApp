export { quizDatabase } from './client';
export type {
  PersistedAnswerRow,
  PersistedProfile,
  PersistedSettings,
  PersistedSnapshot,
  QuizPersistenceAdapter,
} from './persistence.types';
export { DB_NAME, DB_TABLES, DB_VERSION, INITIAL_SCHEMA_SQL } from './schema';
export { persistence } from './sqlite';
