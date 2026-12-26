import { BadRequestException } from '@nestjs/common';
import { ERROR_MESSAGES } from './error-messages.js';

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (cause) {
    throw new BadRequestException(ERROR_MESSAGES.invalidJson, { cause });
  }
}

/** El lector de JSON de Nest ignora los cuerpos sin `Content-Type: application/json`. */
export function parseJsonBody(request: { body?: unknown }, _response: unknown, next: () => void): void {
  const { body } = request;
  const value = parseJson(Buffer.isBuffer(body) ? body.toString('utf8') : '');
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new BadRequestException(ERROR_MESSAGES.notAnObject);
  }
  request.body = value;
  next();
}
