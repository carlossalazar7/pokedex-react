import { describe, expect, it, vi } from 'vitest';
import { searchRecord } from '../../test/fixtures';
import { HISTORY_URL, json, mockFetch, networkFailure, postedBodies } from '../../test/mockFetch';
import { createHttpHistoryRepository } from './httpHistoryRepository';
import { SEED_HISTORY } from './localHistoryData';
import { createLocalHistoryRepository, HISTORY_STORAGE_KEY } from './localHistoryRepository';

describe('repositorio HTTP', () => {
  const repository = createHttpHistoryRepository(HISTORY_URL);

  it('envía la búsqueda y consulta con filtros codificados', async () => {
    const page = { items: [searchRecord()], total: 1, page: 2, pageSize: 15 };
    const fetchMock = mockFetch({
      'POST /api/searches': json(searchRecord(), 201),
      'GET /api/searches?user=a%2Bb%40c.es&page=2&pageSize=15': json(page),
    });
    await expect(repository.recordSearch({ username: 'marina', term: 'pikachu' })).resolves.toEqual(searchRecord());
    expect(postedBodies(fetchMock)).toEqual([{ username: 'marina', term: 'pikachu' }]);
    await expect(repository.fetchSearches({ user: 'a+b@c.es', page: 2 })).resolves.toEqual(page);
  });

  it('traduce los fallos sin recurrir al historial local', async () => {
    mockFetch({ 'GET /api/users': networkFailure, 'POST /api/searches': json({}, 400) });
    await expect(repository.fetchUsers()).rejects.toMatchObject({ code: 'NETWORK' });
    await expect(repository.recordSearch({ username: 'x', term: '' })).rejects.toMatchObject({ code: 'VALIDATION' });
    expect(localStorage).toHaveLength(0);
  });
});

describe('repositorio local', () => {
  const repository = createLocalHistoryRepository();

  it('empieza con los ejemplos, del más reciente al más antiguo', async () => {
    const { items, total } = await repository.fetchSearches({ user: '', page: 1 });
    expect(total).toBe(SEED_HISTORY.searches.length);
    expect(items.map(({ id }) => id)).toEqual([5, 4, 3, 2, 1]);
  });

  it.each(['1', 'MARINA', 'Marina@Example.com'])('encuentra al usuario por %s', async (user) => {
    const { items } = await repository.fetchSearches({ user, page: 1 });
    expect(items.map(({ term }) => term)).toEqual(['gengar', 'pikachu']);
  });

  it.each(['mari', '99'])('no encuentra coincidencias parciales ni inexistentes: %s', async (user) => {
    await expect(repository.fetchSearches({ user, page: 1 })).resolves.toMatchObject({ items: [], total: 0 });
  });

  it('guarda, reutiliza al usuario sin distinguir mayúsculas y lo pone primero', async () => {
    await repository.recordSearch({ username: 'Marina', term: '', typeFilter: 'fire' });
    const { items } = await repository.fetchSearches({ user: '', page: 1 });
    expect(items[0]).toMatchObject({ username: 'marina', term: '', typeFilter: 'fire' });
    const users = await repository.fetchUsers();
    expect(users.find(({ username }) => username === 'marina')?.searchCount).toBe(3);
    expect(users).toHaveLength(3);
  });

  it('no asigna a un usuario nuevo un correo ya usado', async () => {
    const record = await repository.recordSearch({ username: 'otra', email: 'marina@example.com', term: 'mew' });
    expect(record.email).toBeNull();
  });

  it('pagina como la API', async () => {
    for (let index = 0; index < 12; index += 1) {
      await repository.recordSearch({ username: 'nueva', term: `t${index}` });
    }
    const second = await repository.fetchSearches({ user: '', page: 2 });
    expect(second).toMatchObject({ total: 17, page: 2, pageSize: 15 });
    expect(second.items).toHaveLength(2);
  });

  it.each(['{no es json', '{"users":[],"searches":[{"id":"x"}]}'])('ignora datos corruptos: %s', async (raw) => {
    localStorage.setItem(HISTORY_STORAGE_KEY, raw);
    await expect(repository.fetchSearches({ user: '', page: 1 })).resolves.toMatchObject({ total: 5 });
  });

  it('avisa con un error si el navegador no deja guardar', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Lleno', 'QuotaExceededError');
    });
    await expect(repository.recordSearch({ username: 'ana', term: 'mew' })).rejects.toMatchObject({ name: 'AppError' });
  });
});
