import { LEARNING_TOPICS, QUIZ_CATEGORIES } from '@/data';
import type { LearningTopic, QuizCategory } from '@/types';

const POPULAR_TOPIC_IDS = [
  'tc-sangam-landscape',
  'ic-pluralism-syncretism',
  'fe-light-renewal',
  'ma-dravidian-engineering',
];

export type TopicFilterParams = {
  query?: string;
  categoryId?: string;
};

export const learningService = {
  getAllTopics(): LearningTopic[] {
    return LEARNING_TOPICS;
  },

  getPopularTopics(): LearningTopic[] {
    return POPULAR_TOPIC_IDS.map((id) => LEARNING_TOPICS.find((t) => t.id === id)).filter(
      (topic): topic is LearningTopic => topic !== undefined,
    );
  },

  getTopicsByCategory(categoryId: string): LearningTopic[] {
    return LEARNING_TOPICS.filter((topic) => topic.categoryId === categoryId);
  },

  getTopicsByIds(ids: string[]): LearningTopic[] {
    return ids
      .map((id) => LEARNING_TOPICS.find((topic) => topic.id === id))
      .filter((topic): topic is LearningTopic => topic !== undefined);
  },

  getTopicById(topicId: string): LearningTopic | undefined {
    return LEARNING_TOPICS.find((topic) => topic.id === topicId);
  },

  getAdjacentTopics(topicId: string): {
    previous: LearningTopic | undefined;
    next: LearningTopic | undefined;
    index: number;
    total: number;
  } {
    const index = LEARNING_TOPICS.findIndex((topic) => topic.id === topicId);
    if (index === -1) {
      return { previous: undefined, next: undefined, index: -1, total: LEARNING_TOPICS.length };
    }
    return {
      previous: index > 0 ? LEARNING_TOPICS[index - 1] : undefined,
      next: index < LEARNING_TOPICS.length - 1 ? LEARNING_TOPICS[index + 1] : undefined,
      index,
      total: LEARNING_TOPICS.length,
    };
  },

  getRelatedTopics(topicId: string, limit = 3): LearningTopic[] {
    const current = LEARNING_TOPICS.find((topic) => topic.id === topicId);
    if (!current) return [];

    const sameCategory = LEARNING_TOPICS.filter(
      (topic) => topic.categoryId === current.categoryId && topic.id !== current.id,
    );
    const otherPopular = LEARNING_TOPICS.filter(
      (topic) =>
        topic.categoryId !== current.categoryId &&
        topic.id !== current.id &&
        POPULAR_TOPIC_IDS.includes(topic.id),
    );
    const fallbackOthers = LEARNING_TOPICS.filter(
      (topic) =>
        topic.categoryId !== current.categoryId &&
        topic.id !== current.id &&
        !POPULAR_TOPIC_IDS.includes(topic.id),
    );

    return [...sameCategory, ...otherPopular, ...fallbackOthers].slice(0, limit);
  },

  getCategoryById(categoryId: string): QuizCategory | undefined {
    return QUIZ_CATEGORIES.find((category) => category.id === categoryId);
  },

  getTopicCountForCategory(categoryId: string): number {
    return LEARNING_TOPICS.filter((topic) => topic.categoryId === categoryId).length;
  },

  filterAndSearchTopics({ query = '', categoryId = 'all' }: TopicFilterParams): LearningTopic[] {
    const normalized = query.trim().toLowerCase();

    return LEARNING_TOPICS.filter((topic) => {
      if (categoryId !== 'all' && topic.categoryId !== categoryId) {
        return false;
      }

      if (!normalized) {
        return true;
      }

      const category = QUIZ_CATEGORIES.find((cat) => cat.id === topic.categoryId);
      const matchesCategory = category ? category.name.toLowerCase().includes(normalized) : false;

      return (
        matchesCategory ||
        topic.title.toLowerCase().includes(normalized) ||
        topic.introduction.toLowerCase().includes(normalized) ||
        topic.interestingInformation.toLowerCase().includes(normalized) ||
        topic.importantFacts.some((fact) => fact.toLowerCase().includes(normalized)) ||
        topic.examples.some((example) => example.toLowerCase().includes(normalized))
      );
    });
  },

  searchCategoriesAndTopics(query: string): QuizCategory[] {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return QUIZ_CATEGORIES;

    return QUIZ_CATEGORIES.filter((category) => {
      if (
        category.name.toLowerCase().includes(normalized) ||
        category.description.toLowerCase().includes(normalized)
      ) {
        return true;
      }

      const categoryTopics = LEARNING_TOPICS.filter((topic) => topic.categoryId === category.id);
      return categoryTopics.some(
        (topic) =>
          topic.title.toLowerCase().includes(normalized) ||
          topic.introduction.toLowerCase().includes(normalized) ||
          topic.interestingInformation.toLowerCase().includes(normalized) ||
          topic.importantFacts.some((fact) => fact.toLowerCase().includes(normalized)),
      );
    });
  },
};
