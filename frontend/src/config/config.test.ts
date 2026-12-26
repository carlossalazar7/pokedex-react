import { describe, expect, it } from 'vitest';
import { AppError } from '../errors/AppError';
import { createHistoryRepository } from '../services/history/createHistoryRepository';
import { resolveHistoryApiUrl } from './env';
import { shouldRetry } from './queryClient';

describe('modo del historial', () => {
  it('usa la URL configurada, sin barra final, también en producción', () => {
    expect(resolveHistoryApiUrl('https://api.test/', false)).toBe('https://api.test');
  });

  it('sin configurar usa localhost en desarrollo y el modo local en producción', () => {
    expect(resolveHistoryApiUrl(undefined, true)).toBe('http://localhost:4000');
    expect(resolveHistoryApiUrl('  ', false)).toBeNull();
  });

  it('elige la implementación según la URL', () => {
    expect(createHistoryRepository('https://api.test').scope).toBe('shared');
    expect(createHistoryRepository(null).scope).toBe('browser');
  });
});

describe('configuración general', () => {
  it('solo reintenta fallos transitorios y con límite', () => {
    expect(shouldRetry(0, new AppError('NETWORK', ''))).toBe(true);
    expect(shouldRetry(2, new AppError('NETWORK', ''))).toBe(false);
    expect(shouldRetry(0, new AppError('NOT_FOUND', ''))).toBe(false);
  });
});
