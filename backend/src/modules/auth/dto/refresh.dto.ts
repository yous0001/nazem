import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class RefreshDto {
  @ApiPropertyOptional({ description: 'Optional refresh token fallback when cookies are unavailable' })
  @IsOptional()
  @IsString()
  refreshToken?: string;
}
