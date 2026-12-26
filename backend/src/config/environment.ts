import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const BACKEND_ROOT = resolve(import.meta.dirname, '../..');
const ENV_FILE = resolve(BACKEND_ROOT, '.env');
const IN_MEMORY = ':memory:';
const MAX_PORT = 65_535;

const DEFAULTS = {
  PORT: '4000',
  DATABASE_PATH: 'data/pokedex.db',
  CORS_ORIGINS: 'http://localhost:5173,http://localhost:4173',
};

export type Environment = {
  port: number;
  databasePath: string;
  corsOrigins: string[];
};

function parsePort(raw: string): number {
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > MAX_PORT) {
    throw new Error(`PORT no es un puerto válido: ${raw}`);
  }
  return port;
}

/** Un origen con ruta, con "/" final o "*" nunca coincidiría con el que envía el navegador. */
function parseOrigin(raw: string): string {
  if (!URL.canParse(raw) || new URL(raw).origin !== raw) {
    throw new Error(`CORS_ORIGINS contiene un origen no válido: ${raw}. Ejemplo: http://localhost:5173`);
  }
  return raw;
}

export function parseEnvironment(variables: NodeJS.ProcessEnv): Environment {
  const databasePath = variables.DATABASE_PATH || DEFAULTS.DATABASE_PATH;
  const corsOrigins = (variables.CORS_ORIGINS || DEFAULTS.CORS_ORIGINS)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  return {
    port: parsePort(variables.PORT || DEFAULTS.PORT),
    databasePath: databasePath === IN_MEMORY ? IN_MEMORY : resolve(BACKEND_ROOT, databasePath),
    corsOrigins: corsOrigins.map(parseOrigin),
  };
}

export function loadEnvironment(): Environment {
  if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);
  return parseEnvironment(process.env);
}
