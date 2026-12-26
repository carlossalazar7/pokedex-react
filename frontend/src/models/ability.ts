export type AbilitySummary = {
  id: number;
  name: string;
};

export type AbilityPokemon = {
  name: string;
  isHidden: boolean;
};

export type LocalizedText = {
  text: string;
  language: 'es' | 'en';
};

export type AbilityDetail = {
  id: number;
  name: string;
  generation: string;
  spanishName: string | null;
  effect: LocalizedText | null;
  description: LocalizedText | null;
  pokemon: AbilityPokemon[];
};
