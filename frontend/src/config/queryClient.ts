import { QueryCache, QueryClient } from '@tanstack/react-query';
import { isAppError, toAppError } from '../errors/AppError';
import { logger } from '../errors/logger';

const MAX_RETRIES = 2;

export function shouldRetry(failureCount: number, error: unknown): boolean {
  const isTransient = isAppError(error, 'NETWORK') || isAppError(error, 'SERVER');
  return isTransient && failureCount < MAX_RETRIES;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (isAppError(error, 'NOT_FOUND')) return;
        logger.error(`Falló la consulta ${JSON.stringify(query.queryKey)}`, toAppError(error));
      },
    }),
    defaultOptions: {
      // 'always': sin conexión queremos un error con reintento, no una carga pausada sin fin.
      queries: { retry: shouldRetry, networkMode: 'always' },
      mutations: { networkMode: 'always' },
    },
  });
}
