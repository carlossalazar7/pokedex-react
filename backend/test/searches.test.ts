import { afterEach, beforeEach, expect, test } from 'vitest';
import type { SearchPageResponseDto, SearchResponseDto } from '../src/searches/dto/search-response.dto.js';
import type { UserListResponseDto } from '../src/users/dto/user-response.dto.js';
import { startTestApi, type TestApi } from './support/test-api.js';

let api: TestApi;

beforeEach(async () => {
  api = await startTestApi();
});

afterEach(() => api.app.close());

const getPage = (query = '') => api.request<SearchPageResponseDto>(`/api/searches${query}`);

test('historial global: todos los usuarios, del más reciente al más antiguo', async () => {
  const { status, body } = await getPage();
  expect(status).toBe(200);
  expect(body).toMatchObject({ total: 8, page: 1, pageSize: 15 });
  expect(body.items.map(({ id }) => id)).toEqual([8, 7, 6, 5, 4, 3, 2, 1]);
  expect(body.items[2]).toEqual({
    id: 6,
    username: 'brock',
    email: null,
    term: 'geodude',
    typeFilter: 'rock',
    createdAt: '2026-01-11T09:05:00.000Z',
  });
});

test('a igualdad de fecha, primero el ID más alto', async () => {
  await api.dataSource.query("UPDATE searches SET created_at = '2026-01-10T10:00:00.000Z'");
  const { body } = await getPage();
  expect(body.items.map(({ id }) => id)).toEqual([8, 7, 6, 5, 4, 3, 2, 1]);
});

test('pagina sin repetir registros y admite páginas fuera de rango', async () => {
  const second = await getPage('?page=2&pageSize=3');
  expect(second.body.items.map(({ id }) => id)).toEqual([5, 4, 3]);
  const beyond = await getPage('?page=99');
  expect(beyond).toMatchObject({ status: 200, body: { items: [], total: 8, page: 99 } });
});

test.each(['?page=1000000&pageSize=100', '?page=&pageSize=', '?page=1&page=x'])(
  'acepta la paginación %s',
  async (query) => {
    expect((await getPage(query)).status).toBe(200);
  },
);

test.each(['page=0', 'page=1.5', 'page=abc', 'page=1000001', 'pageSize=0', 'pageSize=101'])(
  'rechaza la paginación %s',
  async (query) => {
    const max = query.startsWith('pageSize') ? 100 : 1_000_000;
    expect(await getPage(`?${query}`)).toMatchObject({
      status: 400,
      body: { error: { code: 'VALIDATION', message: `La paginación admite enteros entre 1 y ${max}.` } },
    });
  },
);

test.each(['ash', 'ASH', 'Ash@Example.com', '1', ' ash '])('filtra por username, correo o ID: "%s"', async (user) => {
  const { body } = await getPage(`?user=${encodeURIComponent(user)}`);
  expect(body.total).toBe(3);
  expect(body.items.every(({ username }) => username === 'ash')).toBe(true);
});

test('el username tiene prioridad sobre el ID', async () => {
  await api.dataSource.query("INSERT INTO users (id, username) VALUES (100, 'gary')");
  await api.postSearch({ username: 'gary', term: 'eevee' });
  expect((await getPage('?user=100')).body.items).toMatchObject([{ username: 'gary' }]);
  await api.postSearch({ username: '100', term: 'mew' });
  expect((await getPage('?user=100')).body.items).toMatchObject([{ username: '100' }]);
});

test.each(['nadie', 'as', '01', '99', "' OR 1=1 --"])('sin coincidencia exacta la lista está vacía: "%s"', async (user) => {
  const { status, body } = await getPage(`?user=${encodeURIComponent(user)}`);
  expect([status, body]).toEqual([200, { items: [], total: 0, page: 1, pageSize: 15 }]);
});

test('registra una búsqueda, crea el usuario y lo reutiliza', async () => {
  const first = await api.postSearch<SearchResponseDto>({
    username: 'gary',
    email: 'gary@example.com',
    term: ' Eevee ',
  });
  expect(first.status).toBe(201);
  const { createdAt, ...created } = first.body;
  expect(created).toEqual({ id: 9, username: 'gary', email: 'gary@example.com', term: 'eevee', typeFilter: null });
  expect(new Date(createdAt).toISOString()).toBe(createdAt);
  await api.postSearch({ username: 'GARY', term: '', typeFilter: 'NORMAL' });
  expect((await getPage('?user=gary')).body.items[0]).toMatchObject({ username: 'gary', typeFilter: 'normal' });
  const { body } = await api.request<UserListResponseDto>('/api/users');
  expect(body.items.find(({ username }) => username === 'gary')?.searchCount).toBe(2);
});

test('completa el correo que faltaba y no cambia el que ya existe', async () => {
  const added = await api.postSearch({ username: 'brock', email: 'brock@example.com', term: 'onix' });
  expect(added.body).toMatchObject({ email: 'brock@example.com' });
  const kept = await api.postSearch({ username: 'brock', email: 'otro@example.com', term: 'onix' });
  expect(kept.body).toMatchObject({ email: 'brock@example.com' });
});

test('no permite apropiarse del correo de otro usuario', async () => {
  const created = await api.postSearch({ username: 'jessie', email: 'ASH@example.com', term: 'ekans' });
  expect(created).toMatchObject({ status: 201, body: { email: null } });
  const existing = await api.postSearch({ username: 'brock', email: 'ash@example.com', term: 'onix' });
  expect(existing).toMatchObject({ status: 201, body: { email: null } });
});

test.each([
  [{ username: 'ab', term: 'x' }, '"username" debe tener de 3 a 30 letras, números, puntos o guiones.'],
  [{ username: 'a'.repeat(31), term: 'x' }, '"username" debe tener de 3 a 30 letras, números, puntos o guiones.'],
  [{ term: 'x' }, '"username" debe tener de 3 a 30 letras, números, puntos o guiones.'],
  [{ username: 5, term: 'x' }, '"username" debe ser texto.'],
  [{ username: 'ab', term: 5 }, '"term" debe ser texto.'],
  [{ username: 'ash', term: 'x'.repeat(101) }, '"term" es demasiado largo.'],
  [{ username: 'ash', term: 'x', email: 'nope' }, '"email" no es válido.'],
  [{ username: 'ash', term: 'x', email: `${'a'.repeat(115)}@b.com` }, '"email" no es válido.'],
  [{ username: 'ash', term: 'x', email: 0 }, '"email" debe ser texto.'],
  [{ username: 'ash', term: 'x', typeFilter: 'fire1' }, '"typeFilter" no es válido.'],
  [{ username: 'ash', term: 'x', typeFilter: 'a'.repeat(31) }, '"typeFilter" no es válido.'],
  [{ username: 'ash', term: 'x', typeFilter: false }, '"typeFilter" debe ser texto.'],
  [{ username: 'ash', term: '' }, 'Indica "term" o "typeFilter".'],
  [{ username: 'ash', term: ' ', typeFilter: null }, 'Indica "term" o "typeFilter".'],
  ['{roto', 'El cuerpo no es JSON válido.'],
  ['', 'El cuerpo no es JSON válido.'],
  ['[]', 'El cuerpo debe ser un objeto JSON.'],
  ['null', 'El cuerpo debe ser un objeto JSON.'],
])('rechaza %j y no guarda nada', async (body, message) => {
  expect(await api.postSearch(body)).toMatchObject({
    status: 400,
    body: { error: { code: 'VALIDATION', message } },
  });
  expect((await getPage()).body.total).toBe(8);
});

test('ignora los campos desconocidos', async () => {
  const search = { username: 'ash', term: 'mew', id: 1, createdAt: '2020-01-01T00:00:00.000Z' };
  const { status, body } = await api.postSearch<SearchResponseDto>(search);
  expect([status, body.id]).toEqual([201, 9]);
  expect(body.createdAt).not.toBe(search.createdAt);
});

test('los valores con sintaxis SQL se guardan como texto', async () => {
  const term = "'); drop table searches; --";
  expect((await api.postSearch({ username: 'ash', term })).body).toMatchObject({ term });
  expect((await getPage()).body.total).toBe(9);
});

test('las búsquedas simultáneas se guardan todas, sin duplicar usuarios', async () => {
  const usernames = Array.from({ length: 40 }, (_, index) => `rival${index % 4}`);
  const responses = await Promise.all(usernames.map((username) => api.postSearch({ username, term: 'mew' })));
  expect(responses.every(({ status }) => status === 201)).toBe(true);
  expect((await getPage()).body.total).toBe(48);
  expect((await api.request<UserListResponseDto>('/api/users')).body.items).toHaveLength(7);
});
