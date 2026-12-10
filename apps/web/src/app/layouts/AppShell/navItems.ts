import { CalendarCheck2, Dumbbell, LineChart, ListChecks, UserRound } from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/today', label: 'Today', icon: CalendarCheck2 },
  { to: '/plan', label: 'Plan', icon: ListChecks },
  { to: '/progress', label: 'Progress', icon: LineChart },
  { to: '/library', label: 'Library', icon: Dumbbell },
  { to: '/profile', label: 'Profile', icon: UserRound },
] as const;

export function isActive(pathname: string, to: string): boolean {
  return pathname === to || pathname.startsWith(`${to}/`);
}
