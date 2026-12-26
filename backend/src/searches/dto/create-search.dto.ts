import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import {
  toCleanText,
  toLowerText,
  toOptionalLowerText,
  toOptionalText,
} from '../../common/text.transforms.js';

const USERNAME_PATTERN = /^[A-Za-z0-9_.-]{3,30}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TYPE_PATTERN = /^[a-z-]{1,30}$/;
const EMAIL_MAX_LENGTH = 120;
const TERM_MAX_LENGTH = 100;

const INVALID_USERNAME = '"username" debe tener de 3 a 30 letras, números, puntos o guiones.';
const INVALID_EMAIL = '"email" no es válido.';

export class CreateSearchDto {
  @ApiProperty({
    pattern: USERNAME_PATTERN.source,
    example: 'ash',
    description: 'Se crea si no existe. No distingue mayúsculas.',
  })
  @Transform(toCleanText)
  @IsString({ message: '"username" debe ser texto.' })
  @Matches(USERNAME_PATTERN, { message: INVALID_USERNAME })
  username: string = '';

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    maxLength: EMAIL_MAX_LENGTH,
    example: 'ash@example.com',
    description: 'Solo se guarda si el usuario no tiene correo y no es de otro usuario.',
  })
  @Transform(toOptionalText)
  @IsOptional()
  @IsString({ message: '"email" debe ser texto.' })
  @MaxLength(EMAIL_MAX_LENGTH, { message: INVALID_EMAIL })
  @Matches(EMAIL_PATTERN, { message: INVALID_EMAIL })
  email: string | null = null;

  @ApiPropertyOptional({
    maxLength: TERM_MAX_LENGTH,
    example: 'pikachu',
    description: 'Nombre buscado. Se guarda en minúsculas. Obligatorio si falta `typeFilter`.',
  })
  @Transform(toLowerText)
  @IsString({ message: '"term" debe ser texto.' })
  @MaxLength(TERM_MAX_LENGTH, { message: '"term" es demasiado largo.' })
  term: string = '';

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    pattern: '^[A-Za-z-]{1,30}$',
    example: 'electric',
    description: 'Tipo de Pokémon. Se guarda en minúsculas. Obligatorio si falta `term`.',
  })
  @Transform(toOptionalLowerText)
  @IsOptional()
  @IsString({ message: '"typeFilter" debe ser texto.' })
  @Matches(TYPE_PATTERN, { message: '"typeFilter" no es válido.' })
  typeFilter: string | null = null;
}
