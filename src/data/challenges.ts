import type { CulturalChallenge } from '@/types/challenge';

export const TODAY_DATE_KEY = '2026-12-24';

export const DAILY_CULTURAL_CHALLENGE: CulturalChallenge = {
  id: `daily-challenge-${TODAY_DATE_KEY}`,
  kind: 'daily',
  dateKey: TODAY_DATE_KEY,
  title: 'Daily Cultural Mosaic',
  subtitle: 'Timed 10-question sprint across Indian, Tamil, and World heritage.',
  categoryId: 'all',
  topicId: 'all',
  difficulty: 'Moderate',
  questionCount: 10,
  timeLimitSeconds: 180, // 3 minutes
  xpReward: 150,
  badgeTitle: 'Daily Challenger',
};

export const TOPIC_CHALLENGES: CulturalChallenge[] = [
  {
    id: 'topic-ch-tamil-sangam',
    kind: 'topic',
    title: 'Sangam & Thirukkural Blitz',
    subtitle: 'Beat the clock on classical Tamil literature, Thinai, and ethics.',
    categoryId: 'tamil-culture',
    topicId: 'tc-sangam-landscape',
    difficulty: 'Moderate',
    questionCount: 10,
    timeLimitSeconds: 150,
    xpReward: 140,
    badgeTitle: 'Sangam Scholar',
  },
  {
    id: 'topic-ch-festivals',
    kind: 'topic',
    title: 'Festivals of Light & Harvest',
    subtitle: 'Timed challenge covering Pongal, Onam, Diwali, and global traditions.',
    categoryId: 'festivals',
    topicId: 'fe-harvest-agrarian',
    difficulty: 'Easy',
    questionCount: 10,
    timeLimitSeconds: 120,
    xpReward: 110,
    badgeTitle: 'Festival Keeper',
  },
  {
    id: 'topic-ch-monuments',
    kind: 'topic',
    title: 'Temple & Monument Architect',
    subtitle: 'Test your precision on Dravidian engineering and world wonders.',
    categoryId: 'monuments-architecture',
    topicId: 'ma-dravidian-engineering',
    difficulty: 'Hard',
    questionCount: 10,
    timeLimitSeconds: 180,
    xpReward: 190,
    badgeTitle: 'Heritage Architect',
  },
  {
    id: 'topic-ch-personalities',
    kind: 'topic',
    title: 'Visionaries & Poets Challenge',
    subtitle: 'Rapid-fire questions on Ramanujan, Kalam, Bharati, and Subbulakshmi.',
    categoryId: 'famous-personalities',
    topicId: 'fp-visionaries-science',
    difficulty: 'Moderate',
    questionCount: 10,
    timeLimitSeconds: 150,
    xpReward: 140,
    badgeTitle: 'Luminary Seeker',
  },
];

export const ALL_CHALLENGES: CulturalChallenge[] = [
  DAILY_CULTURAL_CHALLENGE,
  ...TOPIC_CHALLENGES,
];
