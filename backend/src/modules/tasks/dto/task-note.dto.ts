import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateTaskNoteDto {
  @ApiProperty({ example: '## Next steps\n- Review PR #42' })
  @IsString()
  @MinLength(1)
  @MaxLength(20000)
  content!: string;
}

export class UpdateTaskNoteDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(20000)
  content?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isResolved?: boolean;
}

export class TaskNoteResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ format: 'uuid' }) taskId!: string;
  @ApiProperty() content!: string;
  @ApiProperty() isResolved!: boolean;
  @ApiPropertyOptional({ nullable: true }) resolvedAt!: string | null;
  @ApiProperty() createdAt!: string;
  @ApiProperty() updatedAt!: string;
}

export class CleanupOldTasksDto {
  @ApiProperty({ minimum: 7, maximum: 3650, example: 90 })
  @IsInt()
  @Min(7)
  @Max(3650)
  olderThanDays!: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => value === 'true' || value === true)
  @IsBoolean()
  onlyCompleted?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => value === 'true' || value === true)
  @IsBoolean()
  dryRun?: boolean;
}

export class CleanupOldTasksResponseDto {
  @ApiProperty() deletedCount!: number;
  @ApiProperty() cutoffDate!: string;
  @ApiProperty() dryRun!: boolean;
}
