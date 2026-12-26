import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsString, Max, Min } from 'class-validator';
import { firstValue, toCleanText } from '../../common/text.transforms.js';

const DEFAULT_PAGE = 1;
const MAX_PAGE = 1_000_000;
const DEFAULT_PAGE_SIZE = 15;
const MAX_PAGE_SIZE = 100;

function PageNumber(fallback: number, max: number): PropertyDecorator {
  const message = `La paginación admite enteros entre 1 y ${max}.`;
  const decorators = [
    ApiPropertyOptional({ type: 'integer', minimum: 1, maximum: max, default: fallback }),
    Transform(({ value }) => Number(firstValue(value) || fallback)),
    IsInt({ message }),
    Min(1, { message }),
    Max(max, { message }),
  ];
  return (target, property) => {
    for (const decorate of decorators) decorate(target, property);
  };
}

export class SearchQueryDto {
  @ApiPropertyOptional({
    example: 'ash',
    description:
      'Username, correo o ID exactos, en ese orden de prioridad y sin distinguir mayúsculas. Sin él, el historial es el de todos.',
  })
  @Transform((params) => toCleanText({ ...params, value: firstValue(params.value) }))
  @IsString()
  user: string = '';

  @PageNumber(DEFAULT_PAGE, MAX_PAGE)
  page: number = DEFAULT_PAGE;

  @PageNumber(DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE)
  pageSize: number = DEFAULT_PAGE_SIZE;
}
