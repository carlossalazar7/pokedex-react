export const TYPE_LABELS: Readonly<Record<string, string>> = {
  normal: 'Normal',
  fighting: 'Lucha',
  flying: 'Volador',
  poison: 'Veneno',
  ground: 'Tierra',
  rock: 'Roca',
  bug: 'Bicho',
  ghost: 'Fantasma',
  steel: 'Acero',
  fire: 'Fuego',
  water: 'Agua',
  grass: 'Planta',
  electric: 'Eléctrico',
  psychic: 'Psíquico',
  ice: 'Hielo',
  dragon: 'Dragón',
  dark: 'Siniestro',
  fairy: 'Hada',
};

/** Tipos de PokéAPI que existen como recurso pero no tienen Pokémon asociados. */
export const EXCLUDED_TYPES: ReadonlySet<string> = new Set(['unknown', 'shadow', 'stellar']);
