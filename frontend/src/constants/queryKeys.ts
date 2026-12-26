import type { HistoryQuery } from '../models/history';
import type { PokemonSearchFilters } from '../models/pokemon';

export const queryKeys = {
  pokemon: {
    types: ['pokemon', 'types'] as const,
    detail: (name: string) => ['pokemon', 'detail', name] as const,
    search: (filters: PokemonSearchFilters) => ['pokemon', 'search', filters] as const,
  },
  abilities: {
    list: (page: number) => ['abilities', 'list', page] as const,
    detail: (id: number) => ['abilities', 'detail', id] as const,
  },
  history: {
    all: ['history'] as const,
    searches: (query: HistoryQuery) => ['history', 'searches', query] as const,
    users: ['history', 'users'] as const,
  },
} as const;
