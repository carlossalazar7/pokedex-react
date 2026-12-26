import type { Page } from './common';

export type PokemonStat = {
  name: string;
  value: number;
};

export type PokemonAbilityRef = {
  id: number;
  name: string;
  isHidden: boolean;
};

export type Pokemon = {
  id: number;
  name: string;
  imageUrl: string | null;
  types: string[];
  heightMeters: number;
  weightKilograms: number;
  stats: PokemonStat[];
  abilities: PokemonAbilityRef[];
};

export type PokemonSearchFilters = {
  name: string;
  type: string;
  page: number;
};

export type SearchFormValues = {
  name: string;
  type: string;
};

export type PokemonSearchResult = Page<Pokemon>;
