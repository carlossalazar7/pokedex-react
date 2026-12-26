import { HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { ERROR_MESSAGES } from './common/error-messages.js';
import { toErrorResponse } from './common/error-response.dto.js';
import { HttpErrorFilter } from './common/http-error.filter.js';
import { createValidationPipe } from './common/validation.pipe.js';
import type { Environment } from './config/environment.js';
import { createOpenApiDocument } from './openapi.js';

const MAX_BODY_BYTES = 10_000;

export async function createApp(): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
    abortOnError: false,
  });
  const config = app.get<ConfigService<Environment, true>>(ConfigService);

  app.disable('x-powered-by');
  app.disable('etag');
  app.setGlobalPrefix('api');
  app.enableCors({
    origin: config.get('corsOrigins', { infer: true }),
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  });
  app.useBodyParser('raw', { type: () => true, limit: MAX_BODY_BYTES, inflate: false });
  app.useGlobalPipes(createValidationPipe());
  app.useGlobalFilters(new HttpErrorFilter(app.get(HttpAdapterHost)));
  app.enableShutdownHooks();
  SwaggerModule.setup('docs', app, createOpenApiDocument(app), { useGlobalPrefix: true });

  await app.init();
  // Fuera de `/api`, Express respondería el 404 con HTML.
  app.use((_request: unknown, response: unknown) => {
    const body = toErrorResponse(HttpStatus.NOT_FOUND, ERROR_MESSAGES.notFound);
    app.getHttpAdapter().reply(response, body, HttpStatus.NOT_FOUND);
  });
  return app;
}
