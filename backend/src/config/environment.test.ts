import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadEnvironment, parseEnvironment } from './environment.js';

const BACKEND_ROOT = resolve(import.meta.dirname, '../..');

describe('parseEnvironment', () => {
  it.each([{}, { PORT: '', DATABASE_PATH: '', CORS_ORIGINS: '' }])('usa los valores por defecto con %j', (variables) => {
    expect(parseEnvironment(variables)).toEqual({
      port: 4000,
      databasePath: resolve(BACKEND_ROOT, 'data/pokedex.db'),
      corsOrigins: ['http://localhost:5173', 'http://localhost:4173'],
    });
  });

  it('lee las variables definidas', () => {
    const variables = { PORT: '4100', DATABASE_PATH: ':memory:', CORS_ORIGINS: 'https://a.es, https://b.es,' };
    expect(parseEnvironment(variables)).toEqual({
      port: 4100,
      databasePath: ':memory:',
      corsOrigins: ['https://a.es', 'https://b.es'],
    });
  });

  it.each(['0', '65536', '40.5', 'abc'])('rechaza el puerto %s', (PORT) => {
    expect(() => parseEnvironment({ PORT })).toThrow(`PORT no es un puerto válido: ${PORT}`);
  });

  it.each(['*', 'localhost:5173', 'http://localhost:5173/', 'https://a.es/ruta'])('rechaza el origen %s', (origin) => {
    expect(() => parseEnvironment({ CORS_ORIGINS: origin })).toThrow('CORS_ORIGINS contiene un origen no válido');
  });
});

it('loadEnvironment da prioridad a las variables del proceso', () => {
  expect(loadEnvironment().databasePath).toBe(':memory:');
});
