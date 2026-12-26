import { Logger } from '@nestjs/common';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { startTestApi, type TestApi } from './support/test-api.js';

const ORIGIN = 'http://localhost:5173';
const NOT_FOUND = { status: 404, body: { error: { code: 'NOT_FOUND', message: 'Ruta no encontrada.' } } };

let api: TestApi;

beforeEach(async () => {
  api = await startTestApi();
});

afterEach(() => api.app.close());

test('informa de que está en marcha', async () => {
  const { status, headers, body } = await api.request('/api/health');
  expect([status, body]).toEqual([200, { status: 'ok' }]);
  expect(headers.get('content-type')).toBe('application/json; charset=utf-8');
});

test('lista los usuarios por username, con su número de búsquedas', async () => {
  await api.dataSource.query("INSERT INTO users (username) VALUES ('Blue')");
  const { status, body } = await api.request('/api/users');
  expect([status, body]).toEqual([
    200,
    {
      items: [
        { id: 1, username: 'ash', email: 'ash@example.com', searchCount: 3 },
        { id: 4, username: 'Blue', email: null, searchCount: 0 },
        { id: 3, username: 'brock', email: null, searchCount: 2 },
        { id: 2, username: 'misty', email: 'misty@example.com', searchCount: 3 },
      ],
    },
  ]);
});

test.each(['/', '//', '//api/health', '/api', '/api/nada', '/nada', '/api/%ZZ', '/api/searches/1'])(
  'una ruta que no existe responde 404: %s',
  async (path) => {
    expect(await api.request(path)).toMatchObject(NOT_FOUND);
  },
);

test.each([
  ['DELETE', '/api/searches'],
  ['PUT', '/api/searches'],
  ['POST', '/api/users'],
])('un método no admitido responde 404: %s %s', async (method, path) => {
  expect(await api.request(path, { method })).toMatchObject(NOT_FOUND);
});

test('el cuerpo admite 10 kB como máximo', async () => {
  const empty = JSON.stringify({ username: 'ash', term: 'mew', extra: '' });
  const withSize = (bytes: number): string =>
    JSON.stringify({ username: 'ash', term: 'mew', extra: 'x'.repeat(bytes - empty.length) });
  expect((await api.postSearch(withSize(10_000))).status).toBe(201);
  expect(await api.postSearch(withSize(10_001))).toMatchObject({
    status: 413,
    body: { error: { code: 'TOO_LARGE', message: 'El cuerpo es demasiado grande.' } },
  });
});

test('un cuerpo comprimido se rechaza', async () => {
  const init = { method: 'POST', body: '{}', headers: { 'Content-Encoding': 'gzip' } };
  expect(await api.request('/api/searches', init)).toMatchObject({
    status: 400,
    body: { error: { code: 'VALIDATION' } },
  });
});

test('un fallo inesperado no revela detalles, los registra y no deja datos a medias', async () => {
  const logged = vi.spyOn(Logger.prototype, 'error');
  await api.dataSource.query('DROP TABLE searches');
  const { status, body } = await api.postSearch({ username: 'nueva', email: 'nueva@example.com', term: 'mew' });
  expect([status, body]).toEqual([
    500,
    { error: { code: 'SERVER', message: 'Error interno del servidor.' } },
  ]);
  expect(logged).toHaveBeenCalledWith(expect.stringContaining('no such table'));
  expect(logged).not.toHaveBeenCalledWith(expect.stringContaining('nueva@example.com'));
  await expect(api.dataSource.query("SELECT * FROM users WHERE username = 'nueva'")).resolves.toEqual([]);
});

test('CORS solo autoriza los orígenes configurados', async () => {
  const allowed = await api.request('/api/health', { headers: { Origin: ORIGIN } });
  expect(allowed.headers.get('access-control-allow-origin')).toBe(ORIGIN);
  const denied = await api.request('/api/health', { headers: { Origin: 'https://otro.example' } });
  expect(denied.headers.get('access-control-allow-origin')).toBeNull();
});

test('responde a la consulta previa de CORS para enviar JSON', async () => {
  const response = await fetch(`${await api.app.getUrl()}/api/searches`, {
    method: 'OPTIONS',
    headers: {
      Origin: ORIGIN,
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type',
    },
  });
  expect(response.status).toBe(204);
  expect(response.headers.get('access-control-allow-origin')).toBe(ORIGIN);
  expect(response.headers.get('access-control-allow-methods')).toContain('POST');
  expect(response.headers.get('access-control-allow-headers')).toBe('Content-Type');
});
