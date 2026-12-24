import { LEARNING_TOPICS } from '@/data/learning-content';
import { QUIZ_CATEGORIES } from '@/data/mock-quizzes';
import { QUIZ_QUESTIONS } from '@/data/quiz-questions';
import type { LearningTopic, QuizCategory, QuizQuestion } from '@/types';

export type ContentValidationReport = {
  valid: boolean;
  categoryCount: number;
  topicCount: number;
  questionCount: number;
  errors: string[];
};

const categoriesStore: QuizCategory[] = [...QUIZ_CATEGORIES];
const topicsStore: LearningTopic[] = [...LEARNING_TOPICS];
const questionsStore: QuizQuestion[] = [...QUIZ_QUESTIONS];

/**
 * Centralized Expandable Content Registry.
 * Add new categories, learning topics, or quiz questions here (or via SQLite)
 * and all Home, Learn, Quiz, Search, and Progress screens update automatically
 * with zero UI code changes.
 */
export const contentRegistry = {
  getCategories(): QuizCategory[] {
    return categoriesStore;
  },

  getTopics(): LearningTopic[] {
    return topicsStore;
  },

  getQuestions(): QuizQuestion[] {
    return questionsStore;
  },

  registerCategory(category: QuizCategory): void {
    if (!categoriesStore.some((item) => item.id === category.id)) {
      categoriesStore.push(category);
    }
  },

  registerTopics(topics: LearningTopic[]): void {
    for (const topic of topics) {
      if (!topicsStore.some((item) => item.id === topic.id)) {
        topicsStore.push(topic);
      }
    }
  },

  registerQuestions(questions: QuizQuestion[]): void {
    for (const question of questions) {
      if (!questionsStore.some((item) => item.id === question.id)) {
        questionsStore.push(question);
      }
    }
  },

  validate(): ContentValidationReport {
    const errors: string[] = [];
    const categoryIds = new Set<string>();
    const topicIds = new Set<string>();
    const questionIds = new Set<string>();

    for (const cat of categoriesStore) {
      if (!cat.id || !cat.name) {
        errors.push(`Category missing id or name: ${JSON.stringify(cat)}`);
      }
      if (categoryIds.has(cat.id)) {
        errors.push(`Duplicate category id: ${cat.id}`);
      }
      categoryIds.add(cat.id);
    }

    for (const topic of topicsStore) {
      if (topicIds.has(topic.id)) {
        errors.push(`Duplicate topic id: ${topic.id}`);
      }
      topicIds.add(topic.id);
      if (!categoryIds.has(topic.categoryId)) {
        errors.push(`Topic "${topic.id}" references unknown category "${topic.categoryId}"`);
      }
    }

    for (const q of questionsStore) {
      if (!q.id) {
        errors.push('Question missing unique id');
      } else if (questionIds.has(q.id)) {
        errors.push(`Duplicate question id: ${q.id}`);
      }
      questionIds.add(q.id);

      if (!categoryIds.has(q.categoryId)) {
        errors.push(`Question "${q.id}" references unknown category "${q.categoryId}"`);
      }
      if (!topicIds.has(q.topicId)) {
        errors.push(`Question "${q.id}" references unknown topic "${q.topicId}"`);
      }
      if (q.options.length !== 4 || q.options.some((opt) => opt.trim().length === 0)) {
        errors.push(`Question "${q.id}" must have exactly 4 non-empty options`);
      }
      if (q.correctIndex < 0 || q.correctIndex > 3) {
        errors.push(`Question "${q.id}" has invalid correctIndex: ${q.correctIndex}`);
      }
      if (!q.explanation || q.explanation.trim().length === 0) {
        errors.push(`Question "${q.id}" is missing an explanation`);
      }
    }

    return {
      valid: errors.length === 0,
      categoryCount: categoriesStore.length,
      topicCount: topicsStore.length,
      questionCount: questionsStore.length,
      errors,
    };
  },
};
