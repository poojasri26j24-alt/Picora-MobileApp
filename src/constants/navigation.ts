import type { TabItemConfig } from '@/types/navigation';

export const MAIN_TABS: TabItemConfig[] = [
  {
    name: 'index',
    label: 'Home',
    href: '/',
    icon: { ios: 'house.fill', android: 'home', web: 'home' },
  },
  {
    name: 'learn',
    label: 'Learn',
    href: '/learn',
    icon: { ios: 'book.fill', android: 'menu_book', web: 'menu_book' },
  },
  {
    name: 'quiz',
    label: 'Quiz',
    href: '/quiz',
    icon: { ios: 'questionmark.circle.fill', android: 'quiz', web: 'quiz' },
  },
  {
    name: 'progress',
    label: 'Progress',
    href: '/progress',
    icon: { ios: 'chart.bar.fill', android: 'bar_chart', web: 'bar_chart' },
  },
  {
    name: 'profile',
    label: 'Profile',
    href: '/profile',
    icon: { ios: 'person.fill', android: 'person', web: 'person' },
  },
];
