import type { AbilityDetail, LocalizedText } from '../models/ability';
import type { AbilityDto, PokemonDto } from '../models/pokeApiSchemas';
import type { Pokemon } from '../models/pokemon';
import { extractIdFromUrl } from '../utils/pokeUrl';

/** PokéAPI mide en decímetros y hectogramos. */
const TENTHS_PER_UNIT = 10;

type LanguageEntry = { language: { name: string } };

export function toPokemon(dto: PokemonDto): Pokemon {
  const artwork = dto.sprites.other?.['official-artwork']?.front_default;
  return {
    id: dto.id,
    name: dto.name,
    imageUrl: artwork ?? dto.sprites.front_default,
    types: dto.types.map(({ type }) => type.name),
    heightMeters: dto.height / TENTHS_PER_UNIT,
    weightKilograms: dto.weight / TENTHS_PER_UNIT,
    stats: dto.stats.map(({ base_stat, stat }) => ({ name: stat.name, value: base_stat })),
    abilities: dto.abilities.map(({ ability, is_hidden }) => ({
      id: extractIdFromUrl(ability.url),
      name: ability.name,
      isHidden: is_hidden,
    })),
  };
}

/** Hay un texto por edición del juego; el último es el más reciente. */
function pickText<T extends LanguageEntry>(
  entries: readonly T[],
  getText: (entry: T) => string,
): LocalizedText | null {
  for (const language of ['es', 'en'] as const) {
    const entry = entries.findLast((candidate) => candidate.language.name === language);
    const text = entry && getText(entry).trim();
    if (text) return { text, language };
  }
  return null;
}

/** Los textos del juego traen saltos de línea pensados para la pantalla de la consola. */
function joinLines(text: string): string {
  return text.replace(/\s+/g, ' ');
}

export function toAbilityDetail(dto: AbilityDto): AbilityDetail {
  return {
    id: dto.id,
    name: dto.name,
    generation: dto.generation.name,
    spanishName: dto.names.find(({ language }) => language.name === 'es')?.name ?? null,
    effect: pickText(dto.effect_entries, (entry) => entry.effect),
    description: pickText(dto.flavor_text_entries, (entry) => joinLines(entry.flavor_text)),
    pokemon: dto.pokemon.map(({ pokemon, is_hidden }) => ({
      name: pokemon.name,
      isHidden: is_hidden,
    })),
  };
}
