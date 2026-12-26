import type { DataSource } from 'typeorm';
import { SearchEntity } from '../../searches/entities/search.entity.js';
import { UserEntity } from '../../users/entities/user.entity.js';

const EXAMPLE_USERS = [
  { username: 'ash', email: 'ash@example.com', createdAt: '2026-01-10T09:00:00.000Z' },
  { username: 'misty', email: 'misty@example.com', createdAt: '2026-01-10T09:05:00.000Z' },
  { username: 'brock', email: null, createdAt: '2026-01-10T09:10:00.000Z' },
];

const EXAMPLE_SEARCHES = [
  { username: 'ash', term: 'pikachu', typeFilter: null, createdAt: '2026-01-10T10:00:00.000Z' },
  { username: 'misty', term: 'starmie', typeFilter: 'water', createdAt: '2026-01-10T10:12:00.000Z' },
  { username: 'brock', term: 'onix', typeFilter: null, createdAt: '2026-01-10T10:30:00.000Z' },
  { username: 'ash', term: 'charizard', typeFilter: 'fire', createdAt: '2026-01-11T08:15:00.000Z' },
  { username: 'misty', term: '', typeFilter: 'water', createdAt: '2026-01-11T08:40:00.000Z' },
  { username: 'brock', term: 'geodude', typeFilter: 'rock', createdAt: '2026-01-11T09:05:00.000Z' },
  { username: 'ash', term: 'missingno', typeFilter: null, createdAt: '2026-01-12T17:20:00.000Z' },
  { username: 'misty', term: 'psyduck', typeFilter: null, createdAt: '2026-01-12T18:00:00.000Z' },
];

export async function seedExampleData(dataSource: DataSource): Promise<void> {
  await dataSource.transaction(async (manager) => {
    const users = manager.getRepository(UserEntity);
    const searches = manager.getRepository(SearchEntity);

    // `updateEntity(false)`: sin él, TypeORM escribiría los ID generados en estas constantes.
    await users
      .createQueryBuilder()
      .insert()
      .values(EXAMPLE_USERS)
      .orIgnore()
      .updateEntity(false)
      .execute();
    for (const { username, ...search } of EXAMPLE_SEARCHES) {
      const { id: userId } = await users.findOneByOrFail({ username });
      const isLoaded = await searches.existsBy({ userId, createdAt: search.createdAt });
      if (!isLoaded) await searches.insert({ ...search, userId });
    }
  });
}
