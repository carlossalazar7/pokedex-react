const DEVELOPMENT_HISTORY_API_URL = 'http://localhost:4000';

function trimTrailingSlashes(url: string): string {
  return url.replace(/\/+$/, '');
}

export function resolveHistoryApiUrl(
  configured: string | undefined,
  isDevelopment: boolean,
): string | null {
  const value = configured?.trim();
  if (value) return trimTrailingSlashes(value);
  return isDevelopment ? DEVELOPMENT_HISTORY_API_URL : null;
}

export const POKE_API_URL = 'https://pokeapi.co/api/v2';
export const HISTORY_API_URL = resolveHistoryApiUrl(
  import.meta.env.VITE_API_URL,
  import.meta.env.DEV,
);
/** Conserva la barra final: "/repo?q=…" da 404 al recargar en algunos servidores. */
export const ROUTER_BASENAME = import.meta.env.BASE_URL;
