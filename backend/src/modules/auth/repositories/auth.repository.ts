import { Injectable } from '@nestjs/common';
import type { Session, User } from '@prisma/client';
import { PrismaService } from '../../../core/database/prisma.service';
import type { PublicUserRecord } from '../mappers/user.mapper';

const PUBLIC_USER_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  isActive: true,
  avatarUrl: true,
  emailVerifiedAt: true,
  createdAt: true,
} as const;

export interface CreateUserWithDefaultsInput {
  email: string;
  passwordHash: string;
  name: string;
  timezone: string;
  language: string;
}

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  public findUserByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  public findPublicUserById(userId: string): Promise<PublicUserRecord | null> {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: PUBLIC_USER_SELECT,
    });
  }

  public async createUserWithPreferences(input: CreateUserWithDefaultsInput): Promise<PublicUserRecord> {
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: input.email,
          passwordHash: input.passwordHash,
          name: input.name,
        },
        select: PUBLIC_USER_SELECT,
      });

      await tx.userPreference.create({
        data: {
          userId: user.id,
          timezone: input.timezone,
          language: input.language,
        },
      });

      return user;
    });
  }

  public async upsertGoogleUser(input: {
    email: string;
    name: string;
    avatarUrl: string | null;
  }): Promise<PublicUserRecord> {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.user.findUnique({ where: { email: input.email } });
      if (existing) {
        return tx.user.update({
          where: { id: existing.id },
          data: {
            avatarUrl: existing.avatarUrl ?? input.avatarUrl,
            emailVerifiedAt: existing.emailVerifiedAt ?? new Date(),
          },
          select: PUBLIC_USER_SELECT,
        });
      }

      const created = await tx.user.create({
        data: {
          email: input.email,
          name: input.name,
          avatarUrl: input.avatarUrl,
          emailVerifiedAt: new Date(),
          role: 'USER',
        },
        select: PUBLIC_USER_SELECT,
      });

      await tx.userPreference.create({
        data: {
          userId: created.id,
          timezone: 'UTC',
          language: 'en',
        },
      });

      return created;
    });
  }

  public createSession(data: {
    id: string;
    userId: string;
    refreshTokenHash: string;
    expiresAt: Date;
    userAgent: string | null;
    ipAddress: string | null;
  }): Promise<Session> {
    return this.prisma.session.create({ data });
  }

  public findActiveSession(sessionId: string, userId: string): Promise<Session | null> {
    return this.prisma.session.findFirst({
      where: {
        id: sessionId,
        userId,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
    });
  }

  public async rotateSession(
    sessionId: string,
    userId: string,
    expectedHash: string,
    newHash: string,
    expiresAt: Date,
  ): Promise<boolean> {
    const updated = await this.prisma.session.updateMany({
      where: {
        id: sessionId,
        userId,
        refreshTokenHash: expectedHash,
        revokedAt: null,
      },
      data: {
        refreshTokenHash: newHash,
        expiresAt,
      },
    });
    return updated.count === 1;
  }

  public async revokeSession(sessionId: string, userId: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { id: sessionId, userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
