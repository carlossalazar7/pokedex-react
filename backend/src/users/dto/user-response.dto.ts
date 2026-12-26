import { ApiProperty } from '@nestjs/swagger';
import type { UserWithSearchCount } from '../user.model.js';

export class UserResponseDto {
  @ApiProperty({ type: 'integer', example: 1 })
  id: number;

  @ApiProperty({ example: 'ash' })
  username: string;

  @ApiProperty({ type: String, nullable: true, example: 'ash@example.com', description: '`null` si no tiene.' })
  email: string | null;

  @ApiProperty({ type: 'integer', minimum: 0, example: 3, description: 'Búsquedas registradas.' })
  searchCount: number;
}

export class UserListResponseDto {
  @ApiProperty({ type: [UserResponseDto] })
  items: UserResponseDto[];
}

export function toUserResponse(user: UserWithSearchCount): UserResponseDto {
  const { id, username, email, searchCount } = user;
  return { id, username, email, searchCount };
}
