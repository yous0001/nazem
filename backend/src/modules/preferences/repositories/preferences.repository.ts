import { Injectable } from '@nestjs/common';
import { Prisma, type UserPreference } from '@prisma/client';
import { PrismaService } from '../../../core/database/prisma.service';
import type { UpdatePreferencesDto } from '../dto/preferences.dto';

@Injectable()
export class PreferencesRepository {
  constructor(private readonly prisma: PrismaService) {}

  public findOrCreateByUserId(userId: string): Promise<UserPreference> {
    return this.prisma.userPreference.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });
  }

  public updateByUserId(userId: string, data: UpdatePreferencesDto): Promise<UserPreference> {
    const { dailySchedule, ...rest } = data;
    const jsonSchedule =
      dailySchedule === undefined
        ? undefined
        : dailySchedule === null
          ? Prisma.DbNull
          : (dailySchedule as unknown as Prisma.InputJsonValue);

    return this.prisma.userPreference.upsert({
      where: { userId },
      update: {
        ...rest,
        ...(jsonSchedule !== undefined ? { dailySchedule: jsonSchedule } : {}),
      },
      create: {
        userId,
        ...rest,
        ...(jsonSchedule !== undefined ? { dailySchedule: jsonSchedule } : {}),
      },
    });
  }
}
