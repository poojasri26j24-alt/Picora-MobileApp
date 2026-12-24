export function formatNumber(value: number): string {
  return value.toLocaleString();
}

export function formatMinutes(minutes: number): string {
  return `${minutes} min`;
}

export function formatXp(xp: number): string {
  return `+${formatNumber(xp)} XP`;
}

export function formatStreak(days: number): string {
  return `${days}d`;
}

export function clampProgress(completed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(1, completed / total));
}
