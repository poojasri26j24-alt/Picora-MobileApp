import type { Difficulty } from '@/types/quiz';

/**
 * Available question counts per learning topic across difficulty levels.
 * Controls whether 10, 20, or 30 questions can be selected in the Quiz Builder.
 * - Every topic guarantees at least 10 questions so a quiz can always start.
 * - Selected topics unlock 20 questions; full categories & All Categories unlock 20–30.
 */
export const TOPIC_QUESTION_AVAILABILITY: Record<string, Record<Difficulty, number>> = {
  // Indian Culture (Totals: Easy 38, Moderate 32, Hard 24)
  'ic-pluralism-syncretism': { Easy: 20, Moderate: 18, Hard: 14 },
  'ic-gurukula-knowledge': { Easy: 18, Moderate: 14, Hard: 10 },

  // Tamil Culture (Totals: Easy 40, Moderate 34, Hard 26)
  'tc-sangam-landscape': { Easy: 20, Moderate: 18, Hard: 14 },
  'tc-thirukkural-ethics': { Easy: 20, Moderate: 16, Hard: 12 },

  // World Culture (Totals: Easy 32, Moderate 26, Hard 20)
  'wc-etiquette-rituals': { Easy: 18, Moderate: 14, Hard: 10 },
  'wc-oral-folklore': { Easy: 14, Moderate: 12, Hard: 10 },

  // Festivals (Totals: Easy 34, Moderate 28, Hard 22)
  'fe-harvest-agrarian': { Easy: 20, Moderate: 16, Hard: 12 },
  'fe-light-renewal': { Easy: 14, Moderate: 12, Hard: 10 },

  // Traditional Art & Dance (Totals: Easy 30, Moderate 24, Hard 20)
  'ad-classical-grammar': { Easy: 16, Moderate: 12, Hard: 10 },
  'ad-folk-crafts': { Easy: 14, Moderate: 12, Hard: 10 },

  // Historical Heritage (Totals: Easy 30, Moderate 24, Hard 20)
  'hh-maritime-silk': { Easy: 16, Moderate: 12, Hard: 10 },
  'hh-unesco-stewardship': { Easy: 14, Moderate: 12, Hard: 10 },

  // Food & Traditions (Totals: Easy 28, Moderate 22, Hard 20)
  'ft-culinary-science': { Easy: 16, Moderate: 12, Hard: 10 },
  'ft-feasting-community': { Easy: 12, Moderate: 10, Hard: 10 },

  // Monuments & Architecture (Totals: Easy 34, Moderate 28, Hard 22)
  'ma-dravidian-engineering': { Easy: 20, Moderate: 16, Hard: 12 },
  'ma-global-icons': { Easy: 14, Moderate: 12, Hard: 10 },

  // Languages & Literature (Totals: Easy 30, Moderate 24, Hard 20)
  'll-classical-tongues': { Easy: 16, Moderate: 14, Hard: 10 },
  'll-scripts-evolution': { Easy: 14, Moderate: 10, Hard: 10 },

  // Famous Personalities (Totals: Easy 34, Moderate 28, Hard 22)
  'fp-visionaries-science': { Easy: 18, Moderate: 16, Hard: 12 },
  'fp-poets-reformers': { Easy: 16, Moderate: 12, Hard: 10 },
};

export const QUIZ_QUESTION_COUNT_OPTIONS = [10, 20, 30] as const;
