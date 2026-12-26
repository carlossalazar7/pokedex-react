import { resolve } from 'node:path';
import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { createApp } from '../src/app.setup.js';
import { createOpenApiDocument } from '../src/openapi.js';

const CONTRACT_FILE = resolve(import.meta.dirname, '../openapi.json');

let app: INestApplication;

beforeAll(async () => {
  app = await createApp();
});

afterAll(() => app.close());

test('openapi.json coincide con el código; si no, ejecuta `npm run openapi:export`', async () => {
  const contract = `${JSON.stringify(createOpenApiDocument(app), null, 2)}\n`;
  await expect(contract).toMatchFileSnapshot(CONTRACT_FILE);
});

test('cada operación declara resumen, respuesta correcta y errores', () => {
  const operations = Object.entries(createOpenApiDocument(app).paths).flatMap(([path, item]) =>
    [item.get, item.post].flatMap((operation) => (operation ? [{ path, operation }] : [])),
  );
  expect(operations).toHaveLength(4);
  for (const { path, operation } of operations) {
    const statuses = Object.keys(operation.responses);
    expect(operation.summary, path).toBeTruthy();
    expect(statuses.some((status) => status.startsWith('2')), path).toBe(true);
    if (path !== '/api/health') expect(statuses, path).toContain('500');
  }
});

test('la documentación se sirve en /api/docs', async () => {
  await app.listen(0);
  const response = await fetch(`${await app.getUrl()}/api/docs`);
  expect(response.status).toBe(200);
  expect(response.headers.get('content-type')).toContain('text/html');
});
