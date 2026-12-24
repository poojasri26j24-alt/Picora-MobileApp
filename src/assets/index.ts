import type { ImageSource } from 'expo-image';

/**
 * Centralized registry for static binary assets stored in root `assets/`.
 */
export const AppAssets = {
  appIcon: require('@/assets/images/icon.png') as ImageSource,
  splashIcon: require('@/assets/images/splash-icon.png') as ImageSource,
  favicon: require('@/assets/images/favicon.png') as ImageSource,
  tabIcons: {
    home: require('@/assets/images/tabIcons/home.png'),
    explore: require('@/assets/images/tabIcons/explore.png'),
  },
  cultureImages: {
    'indian-culture': require('@/assets/images/culture/indian-culture.jpg'),
    'tamil-culture': require('@/assets/images/culture/tamil-culture.jpg'),
    'world-culture': require('@/assets/images/culture/world-culture.jpg'),
    festivals: require('@/assets/images/culture/festivals.jpg'),
    'traditional-art-dance': require('@/assets/images/culture/traditional-art-dance.jpg'),
    'historical-heritage': require('@/assets/images/culture/historical-heritage.jpg'),
    'food-traditions': require('@/assets/images/culture/food-traditions.jpg'),
    'monuments-architecture': require('@/assets/images/culture/monuments-architecture.jpg'),
    'languages-literature': require('@/assets/images/culture/languages-literature.jpg'),
    'famous-personalities': require('@/assets/images/culture/famous-personalities.jpg'),
  } as Record<string, ImageSource>,
} as const;
