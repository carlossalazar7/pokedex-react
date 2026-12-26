import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createApp } from './app.setup.js';
import type { Environment } from './config/environment.js';

const app = await createApp();
const config = app.get<ConfigService<Environment, true>>(ConfigService);
const port = config.get('port', { infer: true });

await app.listen(port);

const logger = new Logger('Pokedex');
logger.log(`Base de datos: ${config.get('databasePath', { infer: true })}`);
logger.log(`Documentación en http://localhost:${port}/api/docs`);
logger.log(`API en http://localhost:${port}`);
