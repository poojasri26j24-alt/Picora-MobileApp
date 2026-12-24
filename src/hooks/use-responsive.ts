import { useWindowDimensions } from 'react-native';

import { Breakpoints, Spacing } from '@/constants';

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= Breakpoints.tablet;
  const isWide = width >= Breakpoints.wide;
  const isCompact = width < 380;

  return {
    width,
    height,
    isCompact,
    isTablet,
    isWide,
    horizontalPadding: isTablet ? Spacing.fourHalf : Spacing.threeHalf,
    categoryColumns: isTablet ? 3 : 2,
    sectionGap: isTablet ? Spacing.fourHalf : Spacing.four,
  };
}
