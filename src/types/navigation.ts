export type AppRoute = '/' | '/explore' | '/welcome';

export type TabItemConfig = {
  name: string;
  label: string;
  href: AppRoute;
};
