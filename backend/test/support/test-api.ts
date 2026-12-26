import type { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { createApp } from '../../src/app.setup.js';
import { seedExampleData } from '../../src/database/seeds/example-data.js';

export type ApiResponse<T> = { status: number; headers: Headers; body: T };

export type TestApi = {
  app: INestApplication;
  dataSource: DataSource;
  request: <T = unknown>(path: string, init?: RequestInit) => Promise<ApiResponse<T>>;
  /** Un texto se envía tal cual, para probar JSON mal formado. */
  postSearch: <T = unknown>(body: unknown) => Promise<ApiResponse<T>>;
};

export async function startTestApi(): Promise<TestApi> {
  const app = await createApp();
  const dataSource = app.get(DataSource);
  await seedExampleData(dataSource);
  await app.listen(0);
  const baseUrl = await app.getUrl();

  async function request<T>(path: string, init?: RequestInit): Promise<ApiResponse<T>> {
    const response = await fetch(baseUrl + path, init);
    const body = (await response.json()) as T;
    return { status: response.status, headers: response.headers, body };
  }

  return {
    app,
    dataSource,
    request,
    postSearch: (body) =>
      request('/api/searches', {
        method: 'POST',
        body: typeof body === 'string' ? body : JSON.stringify(body),
      }),
  };
}
