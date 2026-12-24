/**
 * Centralized registry for static binary assets stored in root `assets/`.
 */
export const AppAssets = {
  appIcon: require('@/assets/images/icon.png'),
  splashIcon: require('@/assets/images/splash-icon.png'),
  favicon: require('@/assets/images/favicon.png'),
  tabIcons: {
    home: require('@/assets/images/tabIcons/home.png'),
    explore: require('@/assets/images/tabIcons/explore.png'),
  },
} as const;
