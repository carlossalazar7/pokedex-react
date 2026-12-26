import type { EntityManager } from 'typeorm';
import { beforeEach, expect, it, vi } from 'vitest';
import type { TransactionRunner } from '../database/transaction-runner.js';
import type { UsersService } from '../users/users.service.js';
import type { SearchRecord } from './search.model.js';
import type { SearchesRepository } from './searches.repository.js';
import { SearchesService } from './searches.service.js';

const ASH = { id: 1, username: 'ash', email: null };
const RECORD: SearchRecord = {
  id: 5,
  username: 'ash',
  email: null,
  term: 'mew',
  typeFilter: null,
  createdAt: '2026-01-10T10:00:00.000Z',
};

const repository = {
  create: vi.fn<SearchesRepository['create']>(),
  findPage: vi.fn<SearchesRepository['findPage']>(),
};
const users = {
  findByIdentifier: vi.fn<UsersService['findByIdentifier']>(),
  findOrCreate: vi.fn<UsersService['findOrCreate']>(),
};
const manager = {} as EntityManager;
const run = vi.fn((work: (manager: EntityManager) => Promise<unknown>) => work(manager));

const service = new SearchesService(
  repository as unknown as SearchesRepository,
  users as unknown as UsersService,
  { run } as unknown as TransactionRunner,
);

beforeEach(() => {
  vi.clearAllMocks();
  repository.findPage.mockResolvedValue({ items: [RECORD], total: 1 });
  repository.create.mockResolvedValue(RECORD);
  users.findOrCreate.mockResolvedValue(ASH);
});

it('sin usuario devuelve el historial de todos', async () => {
  const page = await service.list({ user: '', page: 1, pageSize: 15 });
  expect(page).toEqual({ items: [RECORD], total: 1, page: 1, pageSize: 15 });
  expect(repository.findPage).toHaveBeenCalledWith({ userId: null, page: 1, pageSize: 15 });
});

it('con un usuario devuelve solo el suyo', async () => {
  users.findByIdentifier.mockResolvedValue(ASH);
  await service.list({ user: 'ash', page: 2, pageSize: 5 });
  expect(repository.findPage).toHaveBeenCalledWith({ userId: 1, page: 2, pageSize: 5 });
});

it('un usuario inexistente no llega a consultar el historial', async () => {
  users.findByIdentifier.mockResolvedValue(null);
  const page = await service.list({ user: 'nadie', page: 1, pageSize: 15 });
  expect(page).toEqual({ items: [], total: 0, page: 1, pageSize: 15 });
  expect(repository.findPage).not.toHaveBeenCalled();
});

it('guarda usuario y búsqueda en la misma transacción', async () => {
  const search = { username: 'ash', email: null, term: 'mew', typeFilter: null };
  await expect(service.record(search)).resolves.toBe(RECORD);
  expect(run).toHaveBeenCalledOnce();
  expect(users.findOrCreate).toHaveBeenCalledWith({ username: 'ash', email: null }, manager);
  expect(repository.create).toHaveBeenCalledWith({ userId: 1, term: 'mew', typeFilter: null }, manager);
});

it('exige un término o un tipo antes de escribir', async () => {
  const search = { username: 'ash', email: null, term: '', typeFilter: null };
  await expect(service.record(search)).rejects.toThrow('Indica "term" o "typeFilter".');
  expect(run).not.toHaveBeenCalled();
});
