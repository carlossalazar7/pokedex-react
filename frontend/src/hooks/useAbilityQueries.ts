import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { queryKeys } from '../constants/queryKeys';
import { POKE_API_STALE_TIME_MS } from '../constants/time';
import type { AbilityDetail, AbilitySummary } from '../models/ability';
import type { Page } from '../models/common';
import { fetchAbilities, fetchAbility } from '../services/pokeApi';

export function useAbilities(page: number): UseQueryResult<Page<AbilitySummary>> {
  return useQuery({
    queryKey: queryKeys.abilities.list(page),
    queryFn: ({ signal }) => fetchAbilities(page, signal),
    staleTime: POKE_API_STALE_TIME_MS,
  });
}

export function useAbility(id: number): UseQueryResult<AbilityDetail> {
  return useQuery({
    queryKey: queryKeys.abilities.detail(id),
    queryFn: ({ signal }) => fetchAbility(id, signal),
    staleTime: POKE_API_STALE_TIME_MS,
  });
}
