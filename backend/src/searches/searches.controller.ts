import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiServerError, ApiTooLargeError, ApiValidationError } from '../common/api-errors.decorator.js';
import { CreateSearchDto } from './dto/create-search.dto.js';
import { SearchQueryDto } from './dto/search-query.dto.js';
import {
  SearchPageResponseDto,
  SearchResponseDto,
  toSearchPageResponse,
  toSearchResponse,
} from './dto/search-response.dto.js';
import { SearchesService } from './searches.service.js';

@ApiTags('Búsquedas')
@Controller('searches')
export class SearchesController {
  constructor(private readonly searches: SearchesService) {}

  @Get()
  @ApiOperation({
    summary: 'Historial de todos los usuarios o de uno, del más reciente al más antiguo',
    description: 'Un usuario inexistente o una página fuera de rango devuelven `items` vacío, no un error.',
  })
  @ApiOkResponse({ type: SearchPageResponseDto, description: 'Una página del historial' })
  @ApiValidationError('La paginación admite enteros entre 1 y 100.')
  @ApiServerError()
  async list(@Query() query: SearchQueryDto): Promise<SearchPageResponseDto> {
    return toSearchPageResponse(await this.searches.list(query));
  }

  @Post()
  @ApiOperation({
    summary: 'Registra una búsqueda y crea al usuario si es la primera',
    description: 'Hace falta `term`, `typeFilter` o los dos.',
  })
  @ApiCreatedResponse({ type: SearchResponseDto, description: 'La búsqueda registrada' })
  @ApiValidationError('Indica "term" o "typeFilter".')
  @ApiTooLargeError()
  @ApiServerError()
  async create(@Body() body: CreateSearchDto): Promise<SearchResponseDto> {
    return toSearchResponse(await this.searches.record(body));
  }
}
