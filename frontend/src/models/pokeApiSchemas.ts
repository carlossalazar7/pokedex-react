import { z } from 'zod';
import { namedResourceSchema } from './common';

const languageSchema = z.object({ name: z.string() });
const artworkSchema = z.object({ front_default: z.string().nullable() });

export const pokemonDtoSchema = z.object({
  id: z.number(),
  name: z.string(),
  height: z.number(),
  weight: z.number(),
  sprites: z.object({
    front_default: z.string().nullable(),
    other: z.object({ 'official-artwork': artworkSchema.optional() }).optional(),
  }),
  types: z.array(z.object({ slot: z.number(), type: namedResourceSchema })),
  stats: z.array(z.object({ base_stat: z.number(), stat: z.object({ name: z.string() }) })),
  abilities: z.array(
    z.object({ is_hidden: z.boolean(), slot: z.number(), ability: namedResourceSchema }),
  ),
});

export const namedPageDtoSchema = z.object({
  count: z.number(),
  results: z.array(namedResourceSchema),
});

export const typeListDtoSchema = z.object({
  results: z.array(namedResourceSchema),
});

export const typeDetailDtoSchema = z.object({
  name: z.string(),
  pokemon: z.array(z.object({ pokemon: namedResourceSchema })),
});

export const abilityDtoSchema = z.object({
  id: z.number(),
  name: z.string(),
  generation: namedResourceSchema,
  names: z.array(z.object({ name: z.string(), language: languageSchema })),
  effect_entries: z.array(z.object({ effect: z.string(), language: languageSchema })),
  flavor_text_entries: z.array(z.object({ flavor_text: z.string(), language: languageSchema })),
  pokemon: z.array(z.object({ is_hidden: z.boolean(), pokemon: namedResourceSchema })),
});

export type PokemonDto = z.infer<typeof pokemonDtoSchema>;
export type AbilityDto = z.infer<typeof abilityDtoSchema>;
