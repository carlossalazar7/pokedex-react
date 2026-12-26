import { DataSource } from 'typeorm';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { seedExampleData } from '../src/database/seeds/example-data.js';
import { createTypeOrmOptions } from '../src/database/typeorm.options.js';

/** Copia del esquema con el que se creaban las bases antes de usar migraciones. */
const OLD_SCHEMA = [
  `CREATE TABLE users (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    username   TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK (length(username) BETWEEN 3 AND 30),
    email      TEXT COLLATE NOCASE UNIQUE,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  )`,
  `CREATE TABLE searches (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    term        TEXT NOT NULL,
    type_filter TEXT,
    created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    CHECK (term <> '' OR type_filter IS NOT NULL)
  )`,
  'CREATE INDEX idx_searches_created ON searches (created_at DESC, id DESC)',
  'CREATE INDEX idx_searches_user ON searches (user_id, created_at DESC, id DESC)',
];

let dataSource: DataSource;

beforeEach(async () => {
  dataSource = await new DataSource(createTypeOrmOptions(':memory:')).initialize();
});

afterEach(() => dataSource.destroy());

async function readSchema(): Promise<unknown> {
  const sql = "SELECT name, sql FROM sqlite_master WHERE name <> 'migrations' ORDER BY name";
  return dataSource.query(sql);
}

async function readRows(): Promise<unknown[]> {
  const users: unknown = await dataSource.query('SELECT * FROM users ORDER BY id');
  const searches: unknown = await dataSource.query('SELECT * FROM searches ORDER BY id');
  return [users, searches];
}

test('se aplica, se deshace y se vuelve a aplicar con el mismo resultado', async () => {
  await dataSource.runMigrations();
  const schema = await readSchema();
  for (const _ of dataSource.migrations) await dataSource.undoLastMigration();
  expect(await dataSource.query("SELECT name FROM sqlite_master WHERE name IN ('users', 'searches')")).toEqual([]);
  await dataSource.runMigrations();
  expect(await readSchema()).toEqual(schema);
});

test('actualiza una base antigua sin cambiar ninguna fila', async () => {
  for (const statement of OLD_SCHEMA) await dataSource.query(statement);
  await dataSource.query(`INSERT INTO users (id, username, email, created_at) VALUES
    (2, 'Ana', 'Ana@example.com', '2025-12-01T10:00:00.000Z'), (7, 'luis', NULL, '2025-12-02T10:00:00.123Z')`);
  await dataSource.query(`INSERT INTO searches (id, user_id, term, type_filter, created_at) VALUES
    (3, 7, 'mew', NULL, '2025-12-02T10:00:00.123Z'), (9, 2, '', 'fire', '2025-12-03T10:00:00.456Z')`);
  const rows = await readRows();

  expect(await dataSource.runMigrations()).toHaveLength(dataSource.migrations.length);
  expect(await readRows()).toEqual(rows);
  expect(await dataSource.query('PRAGMA foreign_key_check')).toEqual([]);
  const upgradedSchema = await readSchema();
  expect(await dataSource.runMigrations()).toEqual([]);

  await dataSource.dropDatabase();
  await dataSource.runMigrations();
  expect(upgradedSchema).toEqual(await readSchema());
});

test('las entidades coinciden con las migraciones', async () => {
  await dataSource.runMigrations();
  const { upQueries } = await dataSource.driver.createSchemaBuilder().log();
  expect(upQueries.map(({ query }) => query)).toEqual([]);
});

test.each([
  ['username repetido', "INSERT INTO users (username) VALUES ('ASH')"],
  ['username corto', "INSERT INTO users (username) VALUES ('ab')"],
  ['correo repetido', "INSERT INTO users (username, email) VALUES ('gary', 'ASH@example.com')"],
  ['búsqueda vacía', "INSERT INTO searches (user_id, term) VALUES (1, '')"],
  ['usuario inexistente', "INSERT INTO searches (user_id, term) VALUES (99, 'mew')"],
])('la base rechaza: %s', async (_case, statement) => {
  await dataSource.runMigrations();
  await seedExampleData(dataSource);
  await expect(dataSource.query(statement)).rejects.toThrow('constraint failed');
});

test('borrar un usuario borra sus búsquedas', async () => {
  await dataSource.runMigrations();
  await seedExampleData(dataSource);
  await dataSource.query("DELETE FROM users WHERE username = 'ash'");
  expect(await dataSource.query('SELECT COUNT(*) AS total FROM searches')).toEqual([{ total: 5 }]);
});

test('los datos de ejemplo no se duplican ni pisan los existentes', async () => {
  await dataSource.runMigrations();
  await dataSource.query("INSERT INTO users (username) VALUES ('invitado')");
  await seedExampleData(dataSource);
  const rows = await readRows();
  await seedExampleData(dataSource);
  expect(await readRows()).toEqual(rows);
  expect(rows.map((table) => Array.isArray(table) && table.length)).toEqual([4, 8]);
  expect(
    await dataSource.query('SELECT DISTINCT u.username FROM searches s JOIN users u ON u.id = s.user_id ORDER BY 1'),
  ).toEqual([{ username: 'ash' }, { username: 'brock' }, { username: 'misty' }]);
});
