import { contentRegistry } from '@/data';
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
    return contentRegistry.getTopics();
  },

  getPopularTopics(): LearningTopic[] {
    const topics = contentRegistry.getTopics();
    return POPULAR_TOPIC_IDS.map((id) => topics.find((t) => t.id === id)).filter(
      (topic): topic is LearningTopic => topic !== undefined,
    );
  },

  getTopicsByCategory(categoryId: string): LearningTopic[] {
    return contentRegistry.getTopics().filter((topic) => topic.categoryId === categoryId);
  },

  getTopicsByIds(ids: string[]): LearningTopic[] {
    const topics = contentRegistry.getTopics();
    return ids
      .map((id) => topics.find((topic) => topic.id === id))
      .filter((topic): topic is LearningTopic => topic !== undefined);
  },

  getTopicById(topicId: string): LearningTopic | undefined {
    return contentRegistry.getTopics().find((topic) => topic.id === topicId);
  },

  getAdjacentTopics(topicId: string): {
    previous: LearningTopic | undefined;
    next: LearningTopic | undefined;
    index: number;
    total: number;
  } {
    const topics = contentRegistry.getTopics();
    const index = topics.findIndex((topic) => topic.id === topicId);
    if (index === -1) {
      return { previous: undefined, next: undefined, index: -1, total: topics.length };
    }
    return {
      previous: index > 0 ? topics[index - 1] : undefined,
      next: index < topics.length - 1 ? topics[index + 1] : undefined,
      index,
      total: topics.length,
    };
  },

  getRelatedTopics(topicId: string, limit = 3): LearningTopic[] {
    const topics = contentRegistry.getTopics();
    const current = topics.find((topic) => topic.id === topicId);
    if (!current) return [];

    const sameCategory = topics.filter(
      (topic) => topic.categoryId === current.categoryId && topic.id !== current.id,
    );
    const otherPopular = topics.filter(
      (topic) =>
        topic.categoryId !== current.categoryId &&
        topic.id !== current.id &&
        POPULAR_TOPIC_IDS.includes(topic.id),
    );
    const fallbackOthers = topics.filter(
      (topic) =>
        topic.categoryId !== current.categoryId &&
        topic.id !== current.id &&
        !POPULAR_TOPIC_IDS.includes(topic.id),
    );

    return [...sameCategory, ...otherPopular, ...fallbackOthers].slice(0, limit);
  },

  getCategoryById(categoryId: string): QuizCategory | undefined {
    return contentRegistry.getCategories().find((category) => category.id === categoryId);
  },

  getTopicCountForCategory(categoryId: string): number {
    return contentRegistry.getTopics().filter((topic) => topic.categoryId === categoryId).length;
  },

  filterAndSearchTopics({ query = '', categoryId = 'all' }: TopicFilterParams): LearningTopic[] {
    const normalized = query.trim().toLowerCase();
    const categories = contentRegistry.getCategories();

    return contentRegistry.getTopics().filter((topic) => {
      if (categoryId !== 'all' && topic.categoryId !== categoryId) {
        return false;
      }

      if (!normalized) {
        return true;
      }

      const category = categories.find((cat) => cat.id === topic.categoryId);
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
    const categories = contentRegistry.getCategories();
    const topics = contentRegistry.getTopics();
    if (!normalized) return categories;

    return categories.filter((category) => {
      if (
        category.name.toLowerCase().includes(normalized) ||
        category.description.toLowerCase().includes(normalized)
      ) {
        return true;
      }

      const categoryTopics = topics.filter((topic) => topic.categoryId === category.id);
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
