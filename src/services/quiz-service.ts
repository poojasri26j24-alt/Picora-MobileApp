import {
  contentRegistry,
  QUIZ_QUESTION_COUNT_OPTIONS,
  TOPIC_QUESTION_AVAILABILITY,
} from '@/data';
import { quizDatabase } from '@/database';
import type {
  Difficulty,
  FeaturedQuiz,
  QuizCategory,
  QuizConfigSelection,
  QuizQuestion,
  QuizQuestionCount,
} from '@/types';
import { filterQuizzesByDifficulty, searchCategories } from '@/utils';

const XP_PER_QUESTION: Record<Difficulty, number> = {
  Easy: 8,
  Moderate: 12,
  Hard: 18,
};

export type QuestionCountOption = {
  count: QuizQuestionCount;
  available: boolean;
  maxAvailable: number;
};

function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

function shuffleQuestionOptions(question: QuizQuestion): QuizQuestion {
  const indexed = question.options.map((text, index) => ({
    text,
    isCorrect: index === question.correctIndex,
  }));
  const shuffled = shuffleArray(indexed);
  const newCorrectIndex = shuffled.findIndex((item) => item.isCorrect) as 0 | 1 | 2 | 3;

  return {
    ...question,
    options: [
      shuffled[0].text,
      shuffled[1].text,
      shuffled[2].text,
      shuffled[3].text,
    ],
    correctIndex: newCorrectIndex,
  };
}

export const quizService = {
  getCategories(): Promise<QuizCategory[]> {
    return quizDatabase.getCategories();
  },

  async getCategoriesByQuery(query: string): Promise<QuizCategory[]> {
    const categories = await quizDatabase.getCategories();
    return searchCategories(categories, query);
  },

  getFeaturedQuizzes(): Promise<FeaturedQuiz[]> {
    return quizDatabase.getFeaturedQuizzes();
  },

  async getQuizzesByDifficulty(difficulty: 'All' | Difficulty): Promise<FeaturedQuiz[]> {
    const quizzes = await quizDatabase.getFeaturedQuizzes();
    return filterQuizzesByDifficulty(quizzes, difficulty);
  },

  getDailyChallenge(): Promise<FeaturedQuiz> {
    return quizDatabase.getDailyChallenge();
  },

  getAvailableQuestionCount(
    categoryId: string,
    topicId: string,
    difficulty: Difficulty,
  ): number {
    const questions = contentRegistry.getQuestions();
    const topics = contentRegistry.getTopics();

    if (topicId !== 'all') {
      const configured = TOPIC_QUESTION_AVAILABILITY[topicId]?.[difficulty] ?? 0;
      const actual = questions.filter(
        (q) => q.topicId === topicId && q.difficulty === difficulty,
      ).length;
      return Math.max(configured, actual);
    }

    const relevantTopics =
      categoryId === 'all'
        ? topics
        : topics.filter((topic) => topic.categoryId === categoryId);

    return relevantTopics.reduce((total, topic) => {
      const configured = TOPIC_QUESTION_AVAILABILITY[topic.id]?.[difficulty] ?? 0;
      const actual = questions.filter(
        (q) => q.topicId === topic.id && q.difficulty === difficulty,
      ).length;
      return total + Math.max(configured, actual);
    }, 0);
  },

  getQuestionCountOptions(
    categoryId: string,
    topicId: string,
    difficulty: Difficulty,
  ): QuestionCountOption[] {
    const maxAvailable = quizService.getAvailableQuestionCount(
      categoryId,
      topicId,
      difficulty,
    );

    return QUIZ_QUESTION_COUNT_OPTIONS.map((count) => ({
      count,
      available: maxAvailable >= count,
      maxAvailable,
    }));
  },

  resolveValidQuestionCount(
    preferred: QuizQuestionCount,
    categoryId: string,
    topicId: string,
    difficulty: Difficulty,
  ): QuizQuestionCount {
    const maxAvailable = quizService.getAvailableQuestionCount(
      categoryId,
      topicId,
      difficulty,
    );
    if (maxAvailable >= preferred) return preferred;
    if (maxAvailable >= 20) return 20;
    return 10;
  },

  /**
   * Builds a randomized, non-repeating list of multiple-choice questions for an attempt.
   * Prioritizes exact topic/category/difficulty matches and expands cleanly without duplicates.
   */
  generateQuizSessionQuestions(
    categoryId: string,
    topicId: string,
    difficulty: Difficulty,
    requestedCount: number,
  ): QuizQuestion[] {
    const allQuestions = contentRegistry.getQuestions();
    const seen = new Set<string>();
    const selected: QuizQuestion[] = [];

    const appendUnique = (pool: QuizQuestion[]) => {
      for (const question of shuffleArray(pool)) {
        if (selected.length >= requestedCount) break;
        if (!seen.has(question.id)) {
          seen.add(question.id);
          selected.push(question);
        }
      }
    };

    if (topicId !== 'all') {
      appendUnique(
        allQuestions.filter(
          (q) => q.topicId === topicId && q.difficulty === difficulty,
        ),
      );
      appendUnique(allQuestions.filter((q) => q.topicId === topicId));
    }

    if (categoryId !== 'all') {
      appendUnique(
        allQuestions.filter(
          (q) => q.categoryId === categoryId && q.difficulty === difficulty,
        ),
      );
      appendUnique(allQuestions.filter((q) => q.categoryId === categoryId));
    }

    appendUnique(allQuestions.filter((q) => q.difficulty === difficulty));
    appendUnique(allQuestions);

    return shuffleArray(selected).map(shuffleQuestionOptions);
  },

  buildConfiguredQuiz(selection: QuizConfigSelection): FeaturedQuiz {
    const category = contentRegistry
      .getCategories()
      .find((cat) => cat.id === selection.categoryId);
    const topic = contentRegistry
      .getTopics()
      .find((item) => item.id === selection.topicId);

    const categoryLabel = category?.name ?? 'All Categories';
    const title = topic
      ? topic.title
      : category
        ? `${category.name} Quiz`
        : 'Mixed Cultural Quiz';
    const description = topic
      ? `Targeted ${selection.difficulty.toLowerCase()} quiz focused on ${topic.title}.`
      : category
        ? `${selection.questionCount} curated ${selection.difficulty.toLowerCase()} questions drawn across ${category.name}.`
        : `${selection.questionCount} curated ${selection.difficulty.toLowerCase()} questions blending all 10 cultural categories.`;

    const secondsPerQuestion =
      selection.difficulty === 'Hard' ? 40 : selection.difficulty === 'Moderate' ? 32 : 25;
    const durationMinutes = Math.max(
      4,
      Math.round((selection.questionCount * secondsPerQuestion) / 60),
    );
    const xpReward = selection.questionCount * XP_PER_QUESTION[selection.difficulty];

    return {
      id: `custom-${selection.categoryId}-${selection.topicId}-${selection.difficulty}-${selection.questionCount}`,
      title,
      categoryId: selection.categoryId,
      categoryName: categoryLabel,
      description,
      difficulty: selection.difficulty,
      questionCount: selection.questionCount,
      durationMinutes,
      xpReward,
    };
  },
};
