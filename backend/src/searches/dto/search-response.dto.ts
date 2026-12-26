import { ApiProperty } from '@nestjs/swagger';
import type { SearchPage, SearchRecord } from '../search.model.js';

export class SearchResponseDto {
  @ApiProperty({ type: 'integer', example: 4 })
  id: number;

  @ApiProperty({ example: 'ash' })
  username: string;

  @ApiProperty({ type: String, nullable: true, example: 'ash@example.com', description: '`null` si no tiene.' })
  email: string | null;

  @ApiProperty({ example: 'charizard', description: 'Vacío si solo se filtró por tipo.' })
  term: string;

  @ApiProperty({ type: String, nullable: true, example: 'fire', description: '`null` si no se filtró.' })
  typeFilter: string | null;

  @ApiProperty({
    format: 'date-time',
    example: '2026-01-11T08:15:00.000Z',
    description: 'ISO 8601 en UTC con milisegundos.',
  })
  createdAt: string;
}

export class SearchPageResponseDto {
  @ApiProperty({ type: [SearchResponseDto], description: 'De la más reciente a la más antigua.' })
  items: SearchResponseDto[];

  @ApiProperty({ type: 'integer', minimum: 0, example: 8, description: 'Registros en todas las páginas.' })
  total: number;

  @ApiProperty({ type: 'integer', minimum: 1, example: 1 })
  page: number;

  @ApiProperty({ type: 'integer', minimum: 1, example: 15 })
  pageSize: number;
}

export function toSearchResponse(search: SearchRecord): SearchResponseDto {
  const { id, username, email, term, typeFilter, createdAt } = search;
  return { id, username, email, term, typeFilter, createdAt };
}

export function toSearchPageResponse({ items, total, page, pageSize }: SearchPage): SearchPageResponseDto {
  return { items: items.map(toSearchResponse), total, page, pageSize };
}
