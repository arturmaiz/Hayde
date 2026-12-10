import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';

import { ACTIVITY_TYPES } from '@hayde/domain';

import {
  type ActivityFilter,
  DEFAULT_FILTERS,
  type LibraryFilters,
} from '../model/library.constants';

/** Library filters live in the URL, so back/forward and shared links keep them. */
export function useLibraryFilters() {
  const [params, setParams] = useSearchParams();

  const filters = useMemo<LibraryFilters>(() => {
    const activity = params.get('activity');
    return {
      query: params.get('q') ?? '',
      activity: (ACTIVITY_TYPES as readonly string[]).includes(activity ?? '')
        ? (activity as ActivityFilter)
        : 'all',
      safeOnly: params.get('safe') === '1',
      myEquipment: params.get('gear') === '1',
    };
  }, [params]);

  const update = useCallback(
    (patch: Partial<LibraryFilters>) => {
      const next = { ...filters, ...patch };
      const out = new URLSearchParams();
      if (next.query) out.set('q', next.query);
      if (next.activity !== 'all') out.set('activity', next.activity);
      if (next.safeOnly) out.set('safe', '1');
      if (next.myEquipment) out.set('gear', '1');
      setParams(out, { replace: true });
    },
    [filters, setParams],
  );

  const reset = useCallback(() => update(DEFAULT_FILTERS), [update]);
  const isFiltered =
    filters.query !== '' || filters.activity !== 'all' || filters.safeOnly || filters.myEquipment;

  return { filters, update, reset, isFiltered };
}
