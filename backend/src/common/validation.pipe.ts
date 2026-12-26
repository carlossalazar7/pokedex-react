import { BadRequestException, ValidationPipe } from '@nestjs/common';
import type { ValidationError } from 'class-validator';

/** El contrato devuelve un solo mensaje: los errores de tipo van antes que los demás. */
export function toFirstMessage(errors: readonly ValidationError[]): string {
  const failed = errors.find(({ constraints }) => constraints?.isString) ?? errors[0];
  const messages = failed?.constraints ?? {};
  return messages.isString ?? Object.values(messages)[0] ?? 'Datos no válidos.';
}

export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    transform: true,
    exceptionFactory: (errors) => new BadRequestException(toFirstMessage(errors)),
  });
}
