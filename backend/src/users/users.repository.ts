import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type EntityManager, type FindOptionsWhere, Repository } from 'typeorm';
import { UserEntity } from './entities/user.entity.js';
import type { NewUser, User, UserWithSearchCount } from './user.model.js';

function toUser({ id, username, email }: UserEntity): User {
  return { id, username, email };
}

function readSearchCount(row: unknown): number {
  if (typeof row === 'object' && row !== null && 'searchCount' in row) return Number(row.searchCount);
  throw new TypeError('La consulta no devolvió "searchCount".');
}

@Injectable()
export class UsersRepository {
  constructor(@InjectRepository(UserEntity) private readonly users: Repository<UserEntity>) {}

  async listWithSearchCount(): Promise<UserWithSearchCount[]> {
    const { entities, raw } = await this.users
      .createQueryBuilder('user')
      .leftJoin('user.searches', 'search')
      .addSelect('COUNT(search.id)', 'searchCount')
      .groupBy('user.id')
      .orderBy('user.username')
      .getRawAndEntities<unknown>();
    return entities.map((entity, index) => ({
      ...toUser(entity),
      searchCount: readSearchCount(raw[index]),
    }));
  }

  findByUsername(username: string, manager?: EntityManager): Promise<User | null> {
    return this.findOne({ username }, manager);
  }

  findByEmail(email: string, manager?: EntityManager): Promise<User | null> {
    return this.findOne({ email }, manager);
  }

  findById(id: number): Promise<User | null> {
    return this.findOne({ id });
  }

  async create(user: NewUser, manager: EntityManager): Promise<User> {
    return toUser(await manager.getRepository(UserEntity).save({ ...user }));
  }

  async setEmail(id: number, email: string, manager: EntityManager): Promise<void> {
    await manager.getRepository(UserEntity).update(id, { email });
  }

  private async findOne(
    where: FindOptionsWhere<UserEntity>,
    manager: EntityManager = this.users.manager,
  ): Promise<User | null> {
    const entity = await manager.getRepository(UserEntity).findOneBy(where);
    return entity && toUser(entity);
  }
}
