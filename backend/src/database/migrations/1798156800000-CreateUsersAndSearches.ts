import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Las bases anteriores a las migraciones ya tienen estas tablas: se apartan para copiar sus filas. */
async function setOldTablesAside(queryRunner: QueryRunner): Promise<void> {
  await queryRunner.query('DROP INDEX "idx_searches_created"');
  await queryRunner.query('DROP INDEX "idx_searches_user"');
  await queryRunner.query('ALTER TABLE "searches" RENAME TO "old_searches"');
  await queryRunner.query('ALTER TABLE "users" RENAME TO "old_users"');
}

async function createTables(queryRunner: QueryRunner): Promise<void> {
  await queryRunner.query(`
    CREATE TABLE "users" (
      "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
      "username" text COLLATE NOCASE NOT NULL,
      "email" text COLLATE NOCASE,
      "created_at" text NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      CONSTRAINT "chk_users_username" CHECK (length("username") BETWEEN 3 AND 30),
      CONSTRAINT "uq_users_username" UNIQUE ("username"),
      CONSTRAINT "uq_users_email" UNIQUE ("email")
    )`);
  await queryRunner.query(`
    CREATE TABLE "searches" (
      "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
      "user_id" integer NOT NULL,
      "term" text NOT NULL,
      "type_filter" text,
      "created_at" text NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      CONSTRAINT "chk_searches_term_or_type" CHECK ("term" <> '' OR "type_filter" IS NOT NULL),
      CONSTRAINT "fk_searches_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE
    )`);
  // SQLite recorre estos índices al revés para dar primero lo más reciente.
  await queryRunner.query('CREATE INDEX "idx_searches_created" ON "searches" ("created_at", "id")');
  await queryRunner.query('CREATE INDEX "idx_searches_user" ON "searches" ("user_id", "created_at", "id")');
}

async function moveOldRows(queryRunner: QueryRunner): Promise<void> {
  await queryRunner.query(`
    INSERT INTO "users" ("id", "username", "email", "created_at")
    SELECT "id", "username", "email", "created_at" FROM "old_users"`);
  await queryRunner.query(`
    INSERT INTO "searches" ("id", "user_id", "term", "type_filter", "created_at")
    SELECT "id", "user_id", "term", "type_filter", "created_at" FROM "old_searches"`);
  await queryRunner.query('DROP TABLE "old_searches"');
  await queryRunner.query('DROP TABLE "old_users"');
}

export class CreateUsersAndSearches1798156800000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    const hasOldTables = await queryRunner.hasTable('users');
    if (hasOldTables) await setOldTablesAside(queryRunner);
    await createTables(queryRunner);
    if (hasOldTables) await moveOldRows(queryRunner);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "searches"');
    await queryRunner.query('DROP TABLE "users"');
  }
}
