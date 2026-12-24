import { useAppTheme } from '@/stores/theme-store';

export function useTheme() {
  return useAppTheme().colors;
}
