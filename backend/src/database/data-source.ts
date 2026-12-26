import { DataSource } from 'typeorm';
import { loadEnvironment } from '../config/environment.js';
import { createTypeOrmOptions } from './typeorm.options.js';

export default new DataSource(createTypeOrmOptions(loadEnvironment().databasePath));
