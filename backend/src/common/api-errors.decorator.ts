import { HttpStatus } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import { ErrorResponseDto, type ErrorStatus, toErrorResponse } from './error-response.dto.js';
import { ERROR_MESSAGES } from './error-messages.js';

function ApiError(status: ErrorStatus, description: string, message: string): MethodDecorator {
  return ApiResponse({ status, description, type: ErrorResponseDto, example: toErrorResponse(status, message) });
}

export const ApiValidationError = (example: string): MethodDecorator =>
  ApiError(HttpStatus.BAD_REQUEST, 'Datos no válidos', example);

export const ApiTooLargeError = (): MethodDecorator =>
  ApiError(HttpStatus.PAYLOAD_TOO_LARGE, 'El cuerpo supera 10 kB', ERROR_MESSAGES.tooLarge);

export const ApiServerError = (): MethodDecorator =>
  ApiError(HttpStatus.INTERNAL_SERVER_ERROR, 'Fallo inesperado', ERROR_MESSAGES.server);
