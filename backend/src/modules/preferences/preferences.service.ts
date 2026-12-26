import { Injectable } from '@nestjs/common';
import type { UserPreference } from '@prisma/client';
import type {
  DailyScheduleMap,
  PreferencesResponseDto,
  UpdatePreferencesDto,
} from './dto/preferences.dto';
import { PreferencesRepository } from './repositories/preferences.repository';

function toPreferencesResponse(pref: UserPreference): PreferencesResponseDto {
  return {
    language: pref.language,
    timezone: pref.timezone,
    theme: pref.theme,
    accentColor: pref.accentColor,
    accentTheme: pref.accentTheme,
    dailySchedule: (pref.dailySchedule as DailyScheduleMap | null) ?? null,
    timeFormat: pref.timeFormat,
    firstDayOfWeek: pref.firstDayOfWeek,
    wakeUpTime: pref.wakeUpTime,
    bedtime: pref.bedtime,
    defaultTaskDurationMinutes: pref.defaultTaskDurationMinutes,
    timelineSnapMinutes: pref.timelineSnapMinutes,
    timelineDensity: pref.timelineDensity,
    focusDurationMinutes: pref.focusDurationMinutes,
    shortBreakMinutes: pref.shortBreakMinutes,
    longBreakMinutes: pref.longBreakMinutes,
    notificationsEnabled: pref.notificationsEnabled,
    reminderMinutesBefore: pref.reminderMinutesBefore,
    quietHoursEnabled: pref.quietHoursEnabled,
    quietHoursStart: pref.quietHoursStart,
    quietHoursEnd: pref.quietHoursEnd,
  };
}

@Injectable()
export class PreferencesService {
  constructor(private readonly preferencesRepository: PreferencesRepository) {}

  public async getPreferences(userId: string): Promise<PreferencesResponseDto> {
    const record = await this.preferencesRepository.findOrCreateByUserId(userId);
    return toPreferencesResponse(record);
  }

  public async updatePreferences(
    userId: string,
    dto: UpdatePreferencesDto,
  ): Promise<PreferencesResponseDto> {
    const record = await this.preferencesRepository.updateByUserId(userId, dto);
    return toPreferencesResponse(record);
  }
}
