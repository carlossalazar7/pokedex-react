import type { SearchRecord } from '../models/history';
import type { AbilityDto, PokemonDto } from '../models/pokeApiSchemas';

const API = 'https://pokeapi.co/api/v2';

export function pokemonDto(overrides: Partial<PokemonDto> = {}): PokemonDto {
  return {
    id: 25,
    name: 'pikachu',
    height: 4,
    weight: 60,
    sprites: {
      front_default: 'https://img.test/sprite.png',
      other: { 'official-artwork': { front_default: 'https://img.test/artwork.png' } },
    },
    types: [{ slot: 1, type: { name: 'electric', url: `${API}/type/13/` } }],
    stats: [
      { base_stat: 35, stat: { name: 'hp' } },
      { base_stat: 90, stat: { name: 'speed' } },
    ],
    abilities: [
      { is_hidden: false, slot: 1, ability: { name: 'static', url: `${API}/ability/9/` } },
      { is_hidden: true, slot: 3, ability: { name: 'lightning-rod', url: `${API}/ability/31/` } },
    ],
    ...overrides,
  };
}

export function abilityDto(overrides: Partial<AbilityDto> = {}): AbilityDto {
  return {
    id: 65,
    name: 'overgrow',
    generation: { name: 'generation-iii', url: `${API}/generation/3/` },
    names: [{ name: 'Espesura', language: { name: 'es' } }],
    effect_entries: [{ effect: 'Strengthens grass moves.', language: { name: 'en' } }],
    flavor_text_entries: [
      { flavor_text: 'Texto\nantiguo.', language: { name: 'es' } },
      { flavor_text: 'Potencia los ataques\nde tipo Planta.', language: { name: 'es' } },
      { flavor_text: 'Powers up Grass-type moves.', language: { name: 'en' } },
    ],
    pokemon: [{ is_hidden: false, pokemon: { name: 'bulbasaur', url: `${API}/pokemon/1/` } }],
    ...overrides,
  };
}

export function namedPage(collection: string, names: readonly string[], count = names.length) {
  const results = names.map((name, index) => ({ name, url: `${API}/${collection}/${index + 1}/` }));
  return { count, results };
}

export function searchRecord(overrides: Partial<SearchRecord> = {}): SearchRecord {
  return {
    id: 1,
    username: 'marina',
    email: 'marina@example.com',
    term: 'pikachu',
    typeFilter: null,
    createdAt: '2026-01-12T09:15:00.000Z',
    ...overrides,
  };
}
