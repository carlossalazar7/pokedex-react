import { Logger } from '@nestjs/common';
import dataSource from './data-source.js';
import { seedExampleData } from './seeds/example-data.js';

const logger = new Logger('Database');
const command = process.argv[2];
if (command !== 'seed' && command !== 'reset') {
  throw new Error('Uso: node dist/database/cli.js <seed|reset>');
}

await dataSource.initialize();
try {
  if (command === 'reset') await dataSource.dropDatabase();
  await dataSource.runMigrations();
  await seedExampleData(dataSource);
} finally {
  await dataSource.destroy();
}
logger.log(`db:${command} completado en ${String(dataSource.options.database)}`);
