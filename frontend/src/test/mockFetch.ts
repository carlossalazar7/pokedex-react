import { type Mock, vi } from 'vitest';
import { POKE_API_URL } from '../config/env';

type Responder = () => Response | Promise<Response>;
type FetchMock = Mock<(url: string, init?: RequestInit) => Promise<Response>>;

export const HISTORY_URL = 'http://history.test';

export function json(body: unknown, status = 200): Responder {
  return () => new Response(JSON.stringify(body), { status });
}

export const notFound = json({ message: 'Not Found' }, 404);

export function networkFailure(): Response {
  throw new TypeError('Failed to fetch');
}

/** Las rutas de PokéAPI van sin su base; las del historial empiezan por /api. */
export function mockFetch(routes: Record<string, Responder>): FetchMock {
  const fetchMock: FetchMock = vi.fn(async (url, init) => {
    const path = url.replace(`${POKE_API_URL}/`, '').replace(HISTORY_URL, '');
    const key = `${init?.method ?? 'GET'} ${path}`;
    const respond = routes[key];
    if (!respond) throw new Error(`Petición no prevista en el test: ${key}`);
    return respond();
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

export function requestedUrls(fetchMock: FetchMock): string[] {
  return fetchMock.mock.calls.map(([url]) => url);
}

export function postedBodies(fetchMock: FetchMock): unknown[] {
  return fetchMock.mock.calls
    .filter(([, init]) => init?.method === 'POST')
    .map(([, init]) => (typeof init?.body === 'string' ? (JSON.parse(init.body) as unknown) : null));
}
