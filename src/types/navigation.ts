import type { SymbolName } from '@/types/quiz';

export type AppRoute = '/' | '/learn' | '/quiz' | '/progress' | '/profile' | '/explore' | '/welcome';

export type MainTabName = 'index' | 'learn' | 'quiz' | 'progress' | 'profile';

export type TabItemConfig = {
  name: MainTabName;
  label: string;
  href: '/' | '/learn' | '/quiz' | '/progress' | '/profile';
  icon: SymbolName;
};
