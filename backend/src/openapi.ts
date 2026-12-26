import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, type OpenAPIObject, SwaggerModule } from '@nestjs/swagger';

const DESCRIPTION = `Guarda y consulta el historial de búsquedas de la Pokédex.

Todos los errores tienen la forma \`{ "error": { "code", "message" } }\`. Una ruta o un método que no
existen responden 404 con el código \`NOT_FOUND\`.`;

export function createOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('API de historial de la Pokédex')
    .setDescription(DESCRIPTION)
    .setVersion('1.0.0')
    .build();
  return SwaggerModule.createDocument(app, config);
}
