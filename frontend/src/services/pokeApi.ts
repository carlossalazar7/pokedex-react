import type { z } from 'zod';
import { POKE_API_URL } from '../config/env';
import { ABILITY_PAGE_SIZE, POKEMON_PAGE_SIZE } from '../constants/pagination';
import { EXCLUDED_TYPES } from '../constants/types';
import { AppError, DEFAULT_ERROR_MESSAGES, isAppError } from '../errors/AppError';
import type { AbilityDetail, AbilitySummary } from '../models/ability';
import type { Page } from '../models/common';
import {
  abilityDtoSchema,
  namedPageDtoSchema,
  pokemonDtoSchema,
  typeDetailDtoSchema,
  typeListDtoSchema,
} from '../models/pokeApiSchemas';
import type { Pokemon, PokemonSearchFilters, PokemonSearchResult } from '../models/pokemon';
import { sliceForPage, toOffset } from '../utils/pagination';
import { extractIdFromUrl } from '../utils/pokeUrl';
import { requestJson } from './http';
import { toAbilityDetail, toPokemon } from './pokeApiMappers';

const RESOURCE_NAME_PATTERN = /^[a-z0-9-]+$/;

async function get<T>(path: string, schema: z.ZodType<T>, signal?: AbortSignal): Promise<T> {
  return requestJson(`${POKE_API_URL}/${path}`, { schema, signal });
}

/** El CDN de PokéAPI responde 403 a los nombres con otros caracteres; aquí cuentan como 404. */
async function getByName<T>(
  resource: { collection: 'pokemon' | 'type'; name: string },
  schema: z.ZodType<T>,
  signal?: AbortSignal,
): Promise<T> {
  if (!RESOURCE_NAME_PATTERN.test(resource.name)) {
    throw new AppError('NOT_FOUND', DEFAULT_ERROR_MESSAGES.NOT_FOUND, resource);
  }
  return get(`${resource.collection}/${resource.name}`, schema, signal);
}

async function nullIfNotFound<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (isAppError(error, 'NOT_FOUND')) return null;
    throw error;
  }
}

export async function fetchPokemonTypes(signal?: AbortSignal): Promise<string[]> {
  const { results } = await get('type', typeListDtoSchema, signal);
  return results.map(({ name }) => name).filter((name) => !EXCLUDED_TYPES.has(name));
}

export async function fetchPokemon(name: string, signal?: AbortSignal): Promise<Pokemon> {
  return toPokemon(await getByName({ collection: 'pokemon', name }, pokemonDtoSchema, signal));
}

async function searchByName(
  { name, type, page }: PokemonSearchFilters,
  signal?: AbortSignal,
): Promise<PokemonSearchResult> {
  const pokemon = await nullIfNotFound(fetchPokemon(name, signal));
  // PokéAPI también resuelve identificadores ("25"), pero esta búsqueda es por nombre exacto.
  const isMatch = pokemon?.name === name && (!type || pokemon.types.includes(type));
  const matches = pokemon && isMatch ? [pokemon] : [];
  return {
    items: sliceForPage(matches, page, POKEMON_PAGE_SIZE),
    total: matches.length,
    page,
    pageSize: POKEMON_PAGE_SIZE,
  };
}

async function fetchNamesPage(page: number, signal?: AbortSignal): Promise<Page<string>> {
  const offset = toOffset(page, POKEMON_PAGE_SIZE);
  const path = `pokemon?limit=${POKEMON_PAGE_SIZE}&offset=${offset}`;
  const { count, results } = await get(path, namedPageDtoSchema, signal);
  return {
    items: results.map(({ name }) => name),
    total: count,
    page,
    pageSize: POKEMON_PAGE_SIZE,
  };
}

async function fetchNamesByType(
  { type, page }: PokemonSearchFilters,
  signal?: AbortSignal,
): Promise<Page<string>> {
  const request = getByName({ collection: 'type', name: type }, typeDetailDtoSchema, signal);
  const detail = await nullIfNotFound(request);
  const names = detail?.name === type ? detail.pokemon.map(({ pokemon }) => pokemon.name) : [];
  return {
    items: sliceForPage(names, page, POKEMON_PAGE_SIZE),
    total: names.length,
    page,
    pageSize: POKEMON_PAGE_SIZE,
  };
}

export async function searchPokemon(
  filters: PokemonSearchFilters,
  signal?: AbortSignal,
): Promise<PokemonSearchResult> {
  if (filters.name) return searchByName(filters, signal);
  const names = filters.type
    ? await fetchNamesByType(filters, signal)
    : await fetchNamesPage(filters.page, signal);
  const items = await Promise.all(names.items.map((name) => fetchPokemon(name, signal)));
  return { ...names, items };
}

export async function fetchAbilities(
  page: number,
  signal?: AbortSignal,
): Promise<Page<AbilitySummary>> {
  const offset = toOffset(page, ABILITY_PAGE_SIZE);
  const path = `ability?limit=${ABILITY_PAGE_SIZE}&offset=${offset}`;
  const { count, results } = await get(path, namedPageDtoSchema, signal);
  return {
    items: results.map(({ name, url }) => ({ id: extractIdFromUrl(url), name })),
    total: count,
    page,
    pageSize: ABILITY_PAGE_SIZE,
  };
}

export async function fetchAbility(id: number, signal?: AbortSignal): Promise<AbilityDetail> {
  return toAbilityDetail(await get(`ability/${id}`, abilityDtoSchema, signal));
}
