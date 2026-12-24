import { LEARNING_TOPICS, QUIZ_CATEGORIES } from '@/data';
import type { LearningTopic, QuizCategory } from '@/types';

export const learningService = {
  getAllTopics(): LearningTopic[] {
    return LEARNING_TOPICS;
  },

  getTopicsByCategory(categoryId: string): LearningTopic[] {
    return LEARNING_TOPICS.filter((topic) => topic.categoryId === categoryId);
  },

  getTopicById(topicId: string): LearningTopic | undefined {
    return LEARNING_TOPICS.find((topic) => topic.id === topicId);
  },

  getCategoryById(categoryId: string): QuizCategory | undefined {
    return QUIZ_CATEGORIES.find((category) => category.id === categoryId);
  },

  getTopicCountForCategory(categoryId: string): number {
    return LEARNING_TOPICS.filter((topic) => topic.categoryId === categoryId).length;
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
