import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { queryKeys } from '../constants/queryKeys';
import { POKE_API_STALE_TIME_MS } from '../constants/time';
import type { Pokemon, PokemonSearchFilters, PokemonSearchResult } from '../models/pokemon';
import { fetchPokemon, fetchPokemonTypes, searchPokemon } from '../services/pokeApi';

export function usePokemonTypes(): UseQueryResult<string[]> {
  return useQuery({
    queryKey: queryKeys.pokemon.types,
    queryFn: ({ signal }) => fetchPokemonTypes(signal),
    staleTime: POKE_API_STALE_TIME_MS,
  });
}

export function usePokemonSearch(filters: PokemonSearchFilters): UseQueryResult<PokemonSearchResult> {
  return useQuery({
    queryKey: queryKeys.pokemon.search(filters),
    queryFn: async ({ signal, client }) => {
      const result = await searchPokemon(filters, signal);
      // Así la ficha de una tarjeta ya cargada se abre al instante.
      for (const pokemon of result.items) {
        client.setQueryData(queryKeys.pokemon.detail(pokemon.name), pokemon);
      }
      return result;
    },
    staleTime: POKE_API_STALE_TIME_MS,
  });
}

export function usePokemon(name: string): UseQueryResult<Pokemon> {
  return useQuery({
    queryKey: queryKeys.pokemon.detail(name),
    queryFn: ({ signal }) => fetchPokemon(name, signal),
    staleTime: POKE_API_STALE_TIME_MS,
  });
}
