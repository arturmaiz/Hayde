import { ACTIVITY_TYPES, type ActivityType } from '@hayde/domain';

export type ActivityFilter = ActivityType | 'all';

export const ACTIVITY_FILTERS: readonly ActivityFilter[] = ['all', ...ACTIVITY_TYPES];

export const DIFFICULTY_LABEL: Record<1 | 2 | 3, string> = {
  1: 'Beginner',
  2: 'Intermediate',
  3: 'Advanced',
};

export interface LibraryFilters {
  query: string;
  activity: ActivityFilter;
  /** Hide movements the user's injuries or health answers rule out. */
  safeOnly: boolean;
  /** Hide movements that need equipment the user doesn't have. */
  myEquipment: boolean;
}

export const DEFAULT_FILTERS: LibraryFilters = {
  query: '',
  activity: 'all',
  safeOnly: false,
  myEquipment: false,
};
