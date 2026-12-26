import type { z } from 'zod';
import { AppError, type AppErrorCode, DEFAULT_ERROR_MESSAGES, toAppError } from '../errors/AppError';

type JsonRequest<T> = {
  schema: z.ZodType<T>;
  signal?: AbortSignal;
  body?: unknown;
};

const FIRST_SERVER_ERROR_STATUS = 500;

const STATUS_ERROR_CODES: Readonly<Record<number, AppErrorCode>> = {
  400: 'VALIDATION',
  401: 'UNAUTHORIZED',
  403: 'UNAUTHORIZED',
  404: 'NOT_FOUND',
  413: 'VALIDATION',
};

function toErrorCode(status: number): AppErrorCode {
  if (status >= FIRST_SERVER_ERROR_STATUS) return 'SERVER';
  return STATUS_ERROR_CODES[status] ?? 'UNKNOWN';
}

function toRequestInit(body: unknown, signal: AbortSignal | undefined): RequestInit {
  if (body === undefined) return { signal };
  return {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  };
}

export async function requestJson<T>(url: string, options: JsonRequest<T>): Promise<T> {
  const { schema, signal, body } = options;
  try {
    const response = await fetch(url, toRequestInit(body, signal));
    if (!response.ok) {
      const code = toErrorCode(response.status);
      throw new AppError(code, DEFAULT_ERROR_MESSAGES[code], `HTTP ${response.status}`);
    }
    const payload: unknown = await response.json();
    return schema.parse(payload);
  } catch (error) {
    // Una petición cancelada no es un fallo: TanStack Query la descarta.
    if (signal?.aborted) throw error;
    throw toAppError(error);
  }
}
