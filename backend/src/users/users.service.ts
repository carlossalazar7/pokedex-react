import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { NewUser, User, UserWithSearchCount } from './user.model.js';
import { UsersRepository } from './users.repository.js';

@Injectable()
export class UsersService {
  constructor(private readonly users: UsersRepository) {}

  list(): Promise<UserWithSearchCount[]> {
    return this.users.listWithSearchCount();
  }

  /** El username manda sobre el ID: un usuario llamado "123" se encuentra por su nombre. */
  async findByIdentifier(identifier: string): Promise<User | null> {
    const user =
      (await this.users.findByUsername(identifier)) ?? (await this.users.findByEmail(identifier));
    if (user) return user;
    const id = Number(identifier);
    // Descarta formas como "01" o "1e0".
    return Number.isSafeInteger(id) && String(id) === identifier ? this.users.findById(id) : null;
  }

  async findOrCreate({ username, email }: NewUser, manager: EntityManager): Promise<User> {
    const existing = await this.users.findByUsername(username, manager);
    if (existing?.email) return existing;

    const freeEmail = await this.keepIfFree(email, manager);
    if (!existing) return this.users.create({ username, email: freeEmail }, manager);
    if (freeEmail) await this.users.setEmail(existing.id, freeEmail, manager);
    return { ...existing, email: freeEmail };
  }

  /** Un correo de otro usuario se ignora: no hay inicio de sesión que demuestre de quién es. */
  private async keepIfFree(email: string | null, manager: EntityManager): Promise<string | null> {
    if (!email) return null;
    return (await this.users.findByEmail(email, manager)) ? null : email;
  }
}
