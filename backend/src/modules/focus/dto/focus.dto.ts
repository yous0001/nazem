import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FocusSessionStatus } from '@prisma/client';
import { IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';

export class StartFocusSessionDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  taskId?: string;

  @ApiProperty({ example: 25, minimum: 1, maximum: 180 })
  @IsInt()
  @Min(1)
  @Max(180)
  durationMinutes!: number;
}

export class FocusElapsedDto {
  @ApiPropertyOptional({ minimum: 0, maximum: 86400 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(86400)
  elapsedSeconds?: number;
}

export class FocusSessionTaskDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() title!: string;
  @ApiPropertyOptional({ nullable: true }) color!: string | null;
  @ApiPropertyOptional({ nullable: true }) iconValue!: string | null;
}

export class FocusSessionResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiPropertyOptional({ format: 'uuid', nullable: true }) taskId!: string | null;
  @ApiProperty() durationMinutes!: number;
  @ApiProperty() elapsedSeconds!: number;
  @ApiProperty({ enum: FocusSessionStatus }) status!: FocusSessionStatus;
  @ApiProperty() startedAt!: string;
  @ApiPropertyOptional({ nullable: true }) pausedAt!: string | null;
  @ApiPropertyOptional({ nullable: true }) completedAt!: string | null;
  @ApiPropertyOptional({ type: FocusSessionTaskDto, nullable: true })
  task!: FocusSessionTaskDto | null;
}
