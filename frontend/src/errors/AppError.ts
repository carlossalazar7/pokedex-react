import { ZodError } from 'zod';

export type AppErrorCode =
  | 'NETWORK'
  | 'UNAUTHORIZED'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'SERVER'
  | 'UNKNOWN';

export const DEFAULT_ERROR_MESSAGES: Readonly<Record<AppErrorCode, string>> = {
  NETWORK: 'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.',
  UNAUTHORIZED: 'No tienes permiso para realizar esta acción.',
  NOT_FOUND: 'No se encontró el recurso solicitado.',
  VALIDATION: 'Los datos recibidos o enviados no son válidos.',
  SERVER: 'El servidor tuvo un problema. Inténtalo de nuevo más tarde.',
  UNKNOWN: 'Ocurrió un error inesperado.',
};

export class AppError extends Error {
  readonly code: AppErrorCode;

  constructor(code: AppErrorCode, message: string, cause?: unknown) {
    super(message, { cause });
    this.name = 'AppError';
    this.code = code;
  }
}

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  // SyntaxError: la respuesta no era JSON.
  if (error instanceof ZodError || error instanceof SyntaxError) {
    return new AppError('VALIDATION', DEFAULT_ERROR_MESSAGES.VALIDATION, error);
  }
  // fetch() rechaza con TypeError cuando no hay red, hay CORS bloqueado o el host no responde.
  if (error instanceof TypeError) {
    return new AppError('NETWORK', DEFAULT_ERROR_MESSAGES.NETWORK, error);
  }
  return new AppError('UNKNOWN', DEFAULT_ERROR_MESSAGES.UNKNOWN, error);
}

export function isAppError(error: unknown, code: AppErrorCode): boolean {
  return error instanceof AppError && error.code === code;
}
