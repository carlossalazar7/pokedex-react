import { lazy } from 'react';

export const HomePage = lazy(async () => ({ default: (await import('./HomePage')).HomePage }));
export const PokemonPage = lazy(async () => ({
  default: (await import('./PokemonPage')).PokemonPage,
}));
export const AbilitiesPage = lazy(async () => ({
  default: (await import('./AbilitiesPage')).AbilitiesPage,
}));
export const AbilityPage = lazy(async () => ({
  default: (await import('./AbilityPage')).AbilityPage,
}));
export const HistoryPage = lazy(async () => ({
  default: (await import('./HistoryPage')).HistoryPage,
}));
export const NotFoundPage = lazy(async () => ({
  default: (await import('./NotFoundPage')).NotFoundPage,
}));
