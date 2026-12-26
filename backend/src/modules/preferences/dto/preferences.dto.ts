import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ThemePreference, TimeFormat, TimelineDensity } from '@prisma/client';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  MaxLength,
} from 'class-validator';

const HH_MM_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
export const ACCENT_THEMES = ['violet', 'ocean', 'emerald', 'sunset', 'rose', 'amber', 'mono'] as const;
export type AccentThemeId = (typeof ACCENT_THEMES)[number];

export interface DayScheduleOverride {
  wakeUpTime: string;
  bedtime: string;
}

export type DailyScheduleMap = Partial<Record<'0' | '1' | '2' | '3' | '4' | '5' | '6', DayScheduleOverride>>;

export class UpdatePreferencesDto {
  @ApiPropertyOptional({ enum: ['en', 'ar'] })
  @IsOptional()
  @IsIn(['en', 'ar'])
  language?: string;

  @ApiPropertyOptional({ example: 'Africa/Cairo' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  timezone?: string;

  @ApiPropertyOptional({ enum: ThemePreference })
  @IsOptional()
  @IsEnum(ThemePreference)
  theme?: ThemePreference;

  @ApiPropertyOptional({ example: '#2563eb' })
  @IsOptional()
  @Matches(/^#[0-9a-fA-F]{6}$/)
  accentColor?: string;

  @ApiPropertyOptional({ enum: ACCENT_THEMES, example: 'violet' })
  @IsOptional()
  @IsIn(ACCENT_THEMES)
  accentTheme?: AccentThemeId;

  @ApiPropertyOptional({
    description: 'Per-weekday waking hours override map ("0"=Sun .. "6"=Sat)',
    nullable: true,
  })
  @IsOptional()
  @IsObject()
  dailySchedule?: DailyScheduleMap | null;

  @ApiPropertyOptional({ enum: TimeFormat })
  @IsOptional()
  @IsEnum(TimeFormat)
  timeFormat?: TimeFormat;

  @ApiPropertyOptional({ minimum: 0, maximum: 6 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(6)
  firstDayOfWeek?: number;

  @ApiPropertyOptional({ example: '07:00' })
  @IsOptional()
  @Matches(HH_MM_PATTERN)
  wakeUpTime?: string;

  @ApiPropertyOptional({ example: '23:00' })
  @IsOptional()
  @Matches(HH_MM_PATTERN)
  bedtime?: string;

  @ApiPropertyOptional({ minimum: 5, maximum: 480 })
  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(480)
  defaultTaskDurationMinutes?: number;

  @ApiPropertyOptional({ enum: [5, 10, 15, 30, 60] })
  @IsOptional()
  @IsIn([5, 10, 15, 30, 60])
  timelineSnapMinutes?: number;

  @ApiPropertyOptional({ enum: TimelineDensity })
  @IsOptional()
  @IsEnum(TimelineDensity)
  timelineDensity?: TimelineDensity;

  @ApiPropertyOptional({ minimum: 5, maximum: 180 })
  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(180)
  focusDurationMinutes?: number;

  @ApiPropertyOptional({ minimum: 1, maximum: 60 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(60)
  shortBreakMinutes?: number;

  @ApiPropertyOptional({ minimum: 5, maximum: 90 })
  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(90)
  longBreakMinutes?: number;

  @IsOptional()
  @IsBoolean()
  notificationsEnabled?: boolean;

  @ApiPropertyOptional({ minimum: 0, maximum: 120 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(120)
  reminderMinutesBefore?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  quietHoursEnabled?: boolean;

  @ApiPropertyOptional({ example: '22:00' })
  @IsOptional()
  @Matches(HH_MM_PATTERN)
  quietHoursStart?: string;

  @ApiPropertyOptional({ example: '07:00' })
  @IsOptional()
  @Matches(HH_MM_PATTERN)
  quietHoursEnd?: string;
}

export class PreferencesResponseDto {
  @ApiProperty({ example: 'en' })
  language!: string;

  @ApiProperty({ example: 'Africa/Cairo' })
  timezone!: string;

  @ApiProperty({ enum: ThemePreference })
  theme!: ThemePreference;

  @ApiProperty({ example: '#2563eb' })
  accentColor!: string;

  @ApiProperty({ enum: ACCENT_THEMES, example: 'violet' })
  accentTheme!: string;

  @ApiPropertyOptional({ nullable: true })
  dailySchedule!: DailyScheduleMap | null;

  @ApiProperty({ enum: TimeFormat })
  timeFormat!: TimeFormat;

  @ApiProperty({ example: 1 })
  firstDayOfWeek!: number;

  @ApiProperty({ example: '07:00' })
  wakeUpTime!: string;

  @ApiProperty({ example: '23:00' })
  bedtime!: string;

  @ApiProperty({ example: 30 })
  defaultTaskDurationMinutes!: number;

  @ApiProperty({ example: 15 })
  timelineSnapMinutes!: number;

  @ApiProperty({ enum: TimelineDensity })
  timelineDensity!: TimelineDensity;

  @ApiProperty({ example: 25 })
  focusDurationMinutes!: number;

  @ApiProperty({ example: 5 })
  shortBreakMinutes!: number;

  @ApiProperty({ example: 15 })
  longBreakMinutes!: number;

  @ApiProperty()
  notificationsEnabled!: boolean;

  @ApiProperty({ example: 10 })
  reminderMinutesBefore!: number;

  @ApiProperty()
  quietHoursEnabled!: boolean;

  @ApiProperty({ example: '22:00' })
  quietHoursStart!: string;

  @ApiProperty({ example: '07:00' })
  quietHoursEnd!: string;
}
