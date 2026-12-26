import { HttpStatus } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';

export const ERROR_CODES = {
  [HttpStatus.BAD_REQUEST]: 'VALIDATION',
  [HttpStatus.NOT_FOUND]: 'NOT_FOUND',
  [HttpStatus.PAYLOAD_TOO_LARGE]: 'TOO_LARGE',
  [HttpStatus.INTERNAL_SERVER_ERROR]: 'SERVER',
} as const;

export type ErrorStatus = keyof typeof ERROR_CODES;
export type ErrorCode = (typeof ERROR_CODES)[ErrorStatus];

export class ErrorDetailDto {
  @ApiProperty({ enum: Object.values(ERROR_CODES), example: 'VALIDATION' })
  code: ErrorCode;

  @ApiProperty({ description: 'Texto en español para mostrar a una persona.', example: '"email" no es válido.' })
  message: string;
}

export class ErrorResponseDto {
  @ApiProperty({ type: ErrorDetailDto })
  error: ErrorDetailDto;
}

export function toErrorResponse(status: ErrorStatus, message: string): ErrorResponseDto {
  return { error: { code: ERROR_CODES[status], message } };
}
