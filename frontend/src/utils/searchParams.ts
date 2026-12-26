import { z } from 'zod';
import { SEARCH_PARAMS } from '../constants/routes';
import type { PokemonSearchFilters, SearchFormValues } from '../models/pokemon';
import { normalizeName } from './format';
import { parsePageParam } from './pagination';

export function readSearchFilters(params: URLSearchParams): PokemonSearchFilters {
  return {
    name: normalizeName(params.get(SEARCH_PARAMS.name) ?? ''),
    type: normalizeName(params.get(SEARCH_PARAMS.type) ?? ''),
    page: parsePageParam(params.get(SEARCH_PARAMS.page)),
  };
}

export function buildFilterParams(values: SearchFormValues): URLSearchParams {
  const params = new URLSearchParams();
  if (values.name) params.set(SEARCH_PARAMS.name, values.name);
  if (values.type) params.set(SEARCH_PARAMS.type, values.type);
  return params;
}

export function buildUserParams(user: string): URLSearchParams {
  const params = new URLSearchParams();
  const value = user.trim();
  if (value) params.set(SEARCH_PARAMS.user, value);
  return params;
}

export function withPage(current: URLSearchParams, page: number): URLSearchParams {
  const params = new URLSearchParams(current);
  params.set(SEARCH_PARAMS.page, String(page));
  return params;
}

const listStateSchema = z.object({ listSearch: z.string() });

export type ListState = z.infer<typeof listStateSchema>;

export function readListSearch(state: unknown): string {
  const result = listStateSchema.safeParse(state);
  return result.success ? result.data.listSearch : '';
}
