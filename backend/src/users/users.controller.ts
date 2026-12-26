import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiServerError } from '../common/api-errors.decorator.js';
import { toUserResponse, UserListResponseDto } from './dto/user-response.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('Usuarios')
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Lista los usuarios, ordenados por username, con su número de búsquedas' })
  @ApiOkResponse({ type: UserListResponseDto, description: 'Todos los usuarios' })
  @ApiServerError()
  async list(): Promise<UserListResponseDto> {
    const users = await this.users.list();
    return { items: users.map(toUserResponse) };
  }
}
