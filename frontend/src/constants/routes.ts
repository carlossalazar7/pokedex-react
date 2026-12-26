export const ROUTES = {
  home: '/',
  abilities: '/habilidades',
  history: '/historial',
  pokemon: (name: string): string => `/pokemon/${encodeURIComponent(name)}`,
  ability: (id: number | string): string => `/habilidades/${id}`,
} as const;

export const ROUTE_PATTERNS = {
  pokemon: '/pokemon/:name',
  ability: '/habilidades/:id',
} as const;

export const SEARCH_PARAMS = {
  name: 'q',
  type: 'type',
  page: 'page',
  user: 'user',
} as const;
