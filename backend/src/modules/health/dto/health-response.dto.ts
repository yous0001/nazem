import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({ example: 'ok' })
  status!: string;

  @ApiProperty({ example: 'nazem-backend' })
  service!: string;

  @ApiProperty({ example: '2026-12-25T16:00:00.000Z' })
  timestamp!: string;

  @ApiProperty({ enum: ['connected', 'disconnected', 'unconfigured'] })
  database!: 'connected' | 'disconnected' | 'unconfigured';
}
