import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DeadlineKind, TaskPriority, TaskStatus } from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export class CreateTaskDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  spaceId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  projectId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiProperty({ example: 'Prepare weekly plan' })
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @ApiPropertyOptional({ enum: TaskPriority })
  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @ApiPropertyOptional({ minimum: 1, maximum: 1440 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1440)
  estimatedDurationMinutes?: number;

  @ApiPropertyOptional({ enum: DeadlineKind })
  @IsOptional()
  @IsEnum(DeadlineKind)
  deadlineKind?: DeadlineKind;

  @ApiPropertyOptional({ example: '2026-12-30' })
  @IsOptional()
  @Matches(DATE_ONLY)
  deadlineDate?: string;

  @ApiPropertyOptional({ example: '2026-12-30T14:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  dueAt?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  tagIds?: string[];

  @ApiPropertyOptional({ example: '#0284c7' })
  @IsOptional()
  @Matches(/^#[0-9a-fA-F]{6}$/)
  color?: string;

  @ApiPropertyOptional({ example: 'lucide', maxLength: 32 })
  @IsOptional()
  @IsString()
  @MaxLength(32)
  iconType?: string;

  @ApiPropertyOptional({ example: 'sparkles', maxLength: 64 })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  iconValue?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  showInTasks?: boolean;
}

export class UpdateTaskDto {
  @ApiProperty({ minimum: 1, description: 'Expected current task version for optimistic locking' })
  @IsInt()
  @Min(1)
  version!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title?: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string | null;

  @ApiPropertyOptional({ enum: TaskStatus })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiPropertyOptional({ enum: TaskPriority })
  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  @IsOptional()
  @IsUUID()
  projectId?: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  @IsOptional()
  @IsUUID()
  categoryId?: string | null;

  @ApiPropertyOptional({ minimum: 1, maximum: 1440, nullable: true })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1440)
  estimatedDurationMinutes?: number | null;

  @ApiPropertyOptional({ enum: DeadlineKind, nullable: true })
  @IsOptional()
  @IsEnum(DeadlineKind)
  deadlineKind?: DeadlineKind | null;

  @ApiPropertyOptional({ example: '2026-12-30', nullable: true })
  @IsOptional()
  @Matches(DATE_ONLY)
  deadlineDate?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsDateString()
  dueAt?: string | null;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  tagIds?: string[];

  @ApiPropertyOptional({ example: '#0284c7' })
  @IsOptional()
  @Matches(/^#[0-9a-fA-F]{6}$/)
  color?: string;

  @ApiPropertyOptional({ example: 'lucide', nullable: true, maxLength: 32 })
  @IsOptional()
  @IsString()
  @MaxLength(32)
  iconType?: string | null;

  @ApiPropertyOptional({ example: 'sparkles', nullable: true, maxLength: 64 })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  iconValue?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  showInTasks?: boolean;

  @ApiPropertyOptional({ minimum: 0, maximum: 100 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  progressPercent?: number;
}

export class QueryTasksDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @ApiPropertyOptional({ enum: TaskStatus })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiPropertyOptional({ enum: TaskPriority })
  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  spaceId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  projectId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  tagId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => value === 'true' || value === true)
  @IsBoolean()
  includeArchived?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => value === 'true' || value === true)
  @IsBoolean()
  includeTimelineOnly?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => value === 'true' || value === true)
  @IsBoolean()
  uncategorized?: boolean;
}

export class CreateChecklistItemDto {
  @ApiProperty({ example: 'Draft outline' })
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title!: string;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  position?: number;
}

export class UpdateChecklistItemDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isCompleted?: boolean;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  position?: number;
}

export class ChecklistItemResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() title!: string;
  @ApiProperty() isCompleted!: boolean;
  @ApiProperty() position!: number;
  @ApiPropertyOptional({ nullable: true }) completedAt!: string | null;
}

export class TaskTagSummaryDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() name!: string;
  @ApiPropertyOptional({ nullable: true }) color!: string | null;
}

export class TaskScheduledBlockSummaryDto {
  @ApiProperty() kind!: 'TIMED' | 'ALL_DAY';
  @ApiPropertyOptional({ nullable: true }) startAt!: string | null;
  @ApiPropertyOptional({ nullable: true }) endAt!: string | null;
  @ApiPropertyOptional({ nullable: true }) localDate!: string | null;
}

export class TaskResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ format: 'uuid' }) spaceId!: string;
  @ApiPropertyOptional({ format: 'uuid', nullable: true }) projectId!: string | null;
  @ApiPropertyOptional({ format: 'uuid', nullable: true }) categoryId!: string | null;
  @ApiProperty() title!: string;
  @ApiPropertyOptional({ nullable: true }) description!: string | null;
  @ApiProperty({ enum: TaskStatus }) status!: TaskStatus;
  @ApiProperty({ enum: TaskPriority }) priority!: TaskPriority;
  @ApiPropertyOptional({ nullable: true }) estimatedDurationMinutes!: number | null;
  @ApiPropertyOptional({ enum: DeadlineKind, nullable: true }) deadlineKind!: DeadlineKind | null;
  @ApiPropertyOptional({ nullable: true }) deadlineDate!: string | null;
  @ApiPropertyOptional({ nullable: true }) dueAt!: string | null;
  @ApiPropertyOptional({ nullable: true }) color!: string | null;
  @ApiPropertyOptional({ nullable: true }) iconType!: string | null;
  @ApiPropertyOptional({ nullable: true }) iconValue!: string | null;
  @ApiProperty() showInTasks!: boolean;
  @ApiProperty() progressPercent!: number;
  @ApiPropertyOptional({ nullable: true }) completedAt!: string | null;
  @ApiPropertyOptional({ nullable: true }) archivedAt!: string | null;
  @ApiProperty() version!: number;
  @ApiProperty({ type: [TaskTagSummaryDto] }) tags!: TaskTagSummaryDto[];
  @ApiProperty({ type: [ChecklistItemResponseDto] }) checklistItems!: ChecklistItemResponseDto[];
  @ApiPropertyOptional({ default: 0 }) notesCount?: number;
  @ApiPropertyOptional({ default: 0 }) openNotesCount?: number;
  @ApiPropertyOptional({ type: TaskScheduledBlockSummaryDto, nullable: true })
  scheduledBlock!: TaskScheduledBlockSummaryDto | null;
  @ApiProperty() createdAt!: string;
  @ApiProperty() updatedAt!: string;
}
