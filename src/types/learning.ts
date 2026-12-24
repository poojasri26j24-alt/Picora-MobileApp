export type LearningLevel = 'Intermediate' | 'Advanced';

export type LearningTopic = {
  id: string;
  categoryId: string;
  title: string;
  level: LearningLevel;
  readingMinutes: number;
  introduction: string;
  importantFacts: string[];
  examples: string[];
  interestingInformation: string;
};
