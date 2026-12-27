import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TaskPriority, TaskStatus, TimeBlockKind } from '@prisma/client';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export class QueryTimeBlocksDto {
  @ApiPropertyOptional({ example: '2026-12-26T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  startAt?: string;

  @ApiPropertyOptional({ example: '2026-12-27T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  endAt?: string;

  @ApiPropertyOptional({ example: '2026-12-26' })
  @IsOptional()
  @Matches(DATE_ONLY)
  localDate?: string;
}

export class CreateTimeBlockDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  taskId!: string;

  @ApiProperty({ enum: TimeBlockKind })
  @IsEnum(TimeBlockKind)
  kind!: TimeBlockKind;

  @ApiPropertyOptional({ example: '2026-12-26T09:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  startAt?: string;

  @ApiPropertyOptional({ example: '2026-12-26T10:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  endAt?: string;

  @ApiPropertyOptional({ example: '2026-12-26' })
  @IsOptional()
  @Matches(DATE_ONLY)
  localDate?: string;

  @ApiProperty({ example: 'Africa/Cairo' })
  @IsString()
  @MaxLength(64)
  timezone!: string;
}

export class UpdateTimeBlockDto {
  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  version!: number;

  @ApiPropertyOptional({ enum: TimeBlockKind })
  @IsOptional()
  @IsEnum(TimeBlockKind)
  kind?: TimeBlockKind;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsDateString()
  startAt?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsDateString()
  endAt?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Matches(DATE_ONLY)
  localDate?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(64)
  timezone?: string;
}

export class DuplicateTimeBlockDto {
  @ApiPropertyOptional({ enum: TimeBlockKind })
  @IsOptional()
  @IsEnum(TimeBlockKind)
  kind?: TimeBlockKind;

  @ApiPropertyOptional({ example: '2026-12-27T09:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  startAt?: string;

  @ApiPropertyOptional({ example: '2026-12-27T10:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  endAt?: string;

  @ApiPropertyOptional({ example: '2026-12-27' })
  @IsOptional()
  @Matches(DATE_ONLY)
  localDate?: string;

  @ApiPropertyOptional({ default: true, description: 'Also clone the underlying task as a fresh copy' })
  @IsOptional()
  cloneTask?: boolean;
}

export class DuplicateDayDto {
  @ApiProperty({ example: '2026-12-26' })
  @Matches(DATE_ONLY)
  sourceDate!: string;

  @ApiProperty({ example: '2026-12-25T22:00:00.000Z' })
  @IsDateString()
  sourceStartAt!: string;

  @ApiProperty({ example: '2026-12-26T21:59:59.999Z' })
  @IsDateString()
  sourceEndAt!: string;

  @ApiProperty({ type: [String], example: ['2026-12-27', '2026-12-29'] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(60)
  @Matches(DATE_ONLY, { each: true })
  targetDates!: string[];

  @ApiPropertyOptional({ type: [String], description: 'Optional subset of time block IDs to copy' })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  blockIds?: string[];

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  cloneTask?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  skipExisting?: boolean;

  @ApiPropertyOptional({ enum: ['skip', 'replace'], default: 'skip' })
  @IsOptional()
  @IsIn(['skip', 'replace'])
  onConflict?: 'skip' | 'replace';

  @ApiPropertyOptional({ example: 'Africa/Cairo' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  timezone?: string;
}

export class DuplicateDayResponseDto {
  @ApiProperty() createdCount!: number;
  @ApiProperty() skippedCount!: number;
  @ApiProperty() replacedCount!: number;
  @ApiProperty() targetDatesCount!: number;
}

export class WidgetBlockSummaryDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() title!: string;
  @ApiProperty({ enum: TaskStatus }) status!: TaskStatus;
  @ApiProperty({ enum: TimeBlockKind }) kind!: TimeBlockKind;
  @ApiPropertyOptional({ nullable: true }) startAt!: string | null;
  @ApiPropertyOptional({ nullable: true }) endAt!: string | null;
  @ApiPropertyOptional({ nullable: true }) color!: string | null;
  @ApiPropertyOptional({ nullable: true }) iconValue!: string | null;
}

export class WidgetTodayResponseDto {
  @ApiProperty({ example: '2026-12-26' }) date!: string;
  @ApiProperty() totalCount!: number;
  @ApiProperty() completedCount!: number;
  @ApiProperty() progressPct!: number;
  @ApiProperty() plannedMinutes!: number;
  @ApiProperty({ type: [WidgetBlockSummaryDto] }) nextBlocks!: WidgetBlockSummaryDto[];
}

export class TimeBlockTaskSummaryDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() title!: string;
  @ApiProperty({ enum: TaskStatus }) status!: TaskStatus;
  @ApiProperty({ enum: TaskPriority }) priority!: TaskPriority;
  @ApiPropertyOptional({ format: 'uuid', nullable: true }) categoryId!: string | null;
  @ApiPropertyOptional({ nullable: true }) color!: string | null;
  @ApiPropertyOptional({ nullable: true }) iconType!: string | null;
  @ApiPropertyOptional({ nullable: true }) iconValue!: string | null;
  @ApiProperty() progressPercent!: number;
  @ApiProperty() version!: number;
}

export class TimeBlockResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ format: 'uuid' }) taskId!: string;
  @ApiProperty({ enum: TimeBlockKind }) kind!: TimeBlockKind;
  @ApiPropertyOptional({ nullable: true }) startAt!: string | null;
  @ApiPropertyOptional({ nullable: true }) endAt!: string | null;
  @ApiPropertyOptional({ nullable: true }) localDate!: string | null;
  @ApiProperty() timezone!: string;
  @ApiProperty() version!: number;
  @ApiProperty() hasOverlap!: boolean;
  @ApiProperty({ type: TimeBlockTaskSummaryDto }) task!: TimeBlockTaskSummaryDto;
  @ApiProperty() createdAt!: string;
  @ApiProperty() updatedAt!: string;
}
