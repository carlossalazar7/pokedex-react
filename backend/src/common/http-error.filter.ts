import {
  type ArgumentsHost,
  BadRequestException,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { HttpAdapterHost } from '@nestjs/core';
import { ERROR_MESSAGES } from './error-messages.js';
import { type ErrorStatus, toErrorResponse } from './error-response.dto.js';

type HttpFailure = { status: ErrorStatus; message: string };

function toHttpFailure(exception: unknown): HttpFailure {
  if (!(exception instanceof HttpException)) {
    return { status: HttpStatus.INTERNAL_SERVER_ERROR, message: ERROR_MESSAGES.server };
  }
  // Express lanza URIError con URL mal codificadas, como `/api/%ZZ`.
  if (exception.cause instanceof URIError) {
    return { status: HttpStatus.NOT_FOUND, message: ERROR_MESSAGES.notFound };
  }
  // Los datos no válidos traen un mensaje propio; los fallos de Express al leer el cuerpo, no.
  if (exception instanceof BadRequestException) {
    return { status: HttpStatus.BAD_REQUEST, message: exception.message };
  }
  switch (exception.getStatus()) {
    case HttpStatus.BAD_REQUEST:
    case HttpStatus.UNSUPPORTED_MEDIA_TYPE:
      return { status: HttpStatus.BAD_REQUEST, message: ERROR_MESSAGES.invalidJson };
    case HttpStatus.NOT_FOUND:
      return { status: HttpStatus.NOT_FOUND, message: ERROR_MESSAGES.notFound };
    case HttpStatus.PAYLOAD_TOO_LARGE:
      return { status: HttpStatus.PAYLOAD_TOO_LARGE, message: ERROR_MESSAGES.tooLarge };
    default:
      return { status: HttpStatus.INTERNAL_SERVER_ERROR, message: ERROR_MESSAGES.server };
  }
}

@Catch()
export class HttpErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpErrorFilter.name);

  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { status, message } = toHttpFailure(exception);
    if (status === HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(exception instanceof Error ? exception.stack : String(exception));
    }
    const response: unknown = host.switchToHttp().getResponse();
    this.adapterHost.httpAdapter.reply(response, toErrorResponse(status, message), status);
  }
}
