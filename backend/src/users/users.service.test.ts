import type { EntityManager } from 'typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { User } from './user.model.js';
import type { UsersRepository } from './users.repository.js';
import { UsersService } from './users.service.js';

const ASH: User = { id: 1, username: 'ash', email: 'ash@example.com' };
const BROCK: User = { id: 3, username: 'brock', email: null };

const repository = {
  listWithSearchCount: vi.fn<UsersRepository['listWithSearchCount']>(),
  findByUsername: vi.fn<UsersRepository['findByUsername']>(),
  findByEmail: vi.fn<UsersRepository['findByEmail']>(),
  findById: vi.fn<UsersRepository['findById']>(),
  create: vi.fn<UsersRepository['create']>(),
  setEmail: vi.fn<UsersRepository['setEmail']>(),
};

const service = new UsersService(repository as unknown as UsersRepository);
const manager = {} as EntityManager;

beforeEach(() => {
  vi.resetAllMocks();
  repository.findByUsername.mockResolvedValue(null);
  repository.findByEmail.mockResolvedValue(null);
  repository.findById.mockResolvedValue(null);
  repository.create.mockImplementation(async (user) => ({ id: 4, ...user }));
});

describe('findByIdentifier', () => {
  it('prefiere el username al correo y el correo al ID', async () => {
    repository.findByEmail.mockResolvedValue(BROCK);
    repository.findById.mockResolvedValue(BROCK);
    await expect(service.findByIdentifier('3')).resolves.toBe(BROCK);
    expect(repository.findById).not.toHaveBeenCalled();
    repository.findByUsername.mockResolvedValue(ASH);
    await expect(service.findByIdentifier('3')).resolves.toBe(ASH);
  });

  it('busca por ID si nadie tiene ese username ni ese correo', async () => {
    repository.findById.mockResolvedValue(BROCK);
    await expect(service.findByIdentifier('3')).resolves.toBe(BROCK);
    expect(repository.findById).toHaveBeenCalledWith(3);
  });

  it.each(['03', '3e0', ' 3', 'nadie', '99999999999999999999'])('no interpreta "%s" como ID', async (identifier) => {
    await expect(service.findByIdentifier(identifier)).resolves.toBeNull();
    expect(repository.findById).not.toHaveBeenCalled();
  });
});

describe('findOrCreate', () => {
  it('crea al usuario nuevo con su correo', async () => {
    const user = { username: 'gary', email: 'gary@example.com' };
    await expect(service.findOrCreate(user, manager)).resolves.toEqual({ id: 4, ...user });
  });

  it('crea al usuario sin correo si es de otro', async () => {
    repository.findByEmail.mockResolvedValue(ASH);
    await service.findOrCreate({ username: 'gary', email: 'ash@example.com' }, manager);
    expect(repository.create).toHaveBeenCalledWith({ username: 'gary', email: null }, manager);
  });

  it('completa el correo que faltaba', async () => {
    repository.findByUsername.mockResolvedValue(BROCK);
    const user = await service.findOrCreate({ username: 'brock', email: 'brock@example.com' }, manager);
    expect(user).toEqual({ ...BROCK, email: 'brock@example.com' });
    expect(repository.setEmail).toHaveBeenCalledWith(3, 'brock@example.com', manager);
  });

  it.each([
    [ASH, 'otro@example.com'],
    [BROCK, null],
  ])('no modifica a %j con el correo %s', async (existing, email) => {
    repository.findByUsername.mockResolvedValue(existing);
    await expect(service.findOrCreate({ username: existing.username, email }, manager)).resolves.toEqual(existing);
    expect(repository.setEmail).not.toHaveBeenCalled();
    expect(repository.create).not.toHaveBeenCalled();
  });
});
