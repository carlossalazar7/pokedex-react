import type { DataSourceOptions } from 'typeorm';
import { SearchEntity } from '../searches/entities/search.entity.js';
import { UserEntity } from '../users/entities/user.entity.js';
import { CreateUsersAndSearches1798156800000 } from './migrations/1798156800000-CreateUsersAndSearches.js';

export function createTypeOrmOptions(databasePath: string): DataSourceOptions {
  return {
    type: 'better-sqlite3',
    database: databasePath,
    entities: [UserEntity, SearchEntity],
    // Revisa las migraciones que genere TypeORM: en SQLite rehace la tabla y pierde `COLLATE NOCASE`.
    migrations: [CreateUsersAndSearches1798156800000],
    synchronize: false,
    enableWAL: true,
  };
}
