import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({ enum: ['ok'], example: 'ok' })
  status: 'ok';
}

@ApiTags('Estado')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Indica que el servicio está en marcha' })
  @ApiOkResponse({ type: HealthResponseDto, description: 'En marcha' })
  check(): HealthResponseDto {
    return { status: 'ok' };
  }
}
