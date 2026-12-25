import { Injectable } from '@nestjs/common';
import type { UserRole } from '@prisma/client';
import { PrismaService } from '../../../core/database/prisma.service';

export interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
}

@Injectable()
export class AdminRepository {
  constructor(private readonly prisma: PrismaService) {}

  public listUsers(): Promise<AdminUserRow[]> {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  public findUserSummary(userId: string): Promise<AdminUserRow | null> {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
  }

  public updateUserRole(userId: string, role: UserRole): Promise<AdminUserRow> {
    return this.prisma.user.update({
      where: { id: userId },
      data: { role },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
  }

  public async updateUserStatus(userId: string, isActive: boolean): Promise<AdminUserRow> {
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: userId },
        data: { isActive },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      });
      if (!isActive) {
        await tx.session.updateMany({
          where: { userId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }
      return updated;
    });
  }

  public async getStats(): Promise<{
    totalUsers: number;
    activeUsers: number;
    totalTasks: number;
    completedTasks: number;
    roles: Record<UserRole, number>;
  }> {
    const [totalUsers, activeUsers, totalTasks, completedTasks, roleGroups] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { isActive: true } }),
      this.prisma.task.count(),
      this.prisma.task.count({ where: { status: 'COMPLETED' } }),
      this.prisma.user.groupBy({ by: ['role'], _count: { role: true } }),
    ]);

    const roles: Record<UserRole, number> = { USER: 0, ADMIN: 0, SUPERADMIN: 0 };
    for (const group of roleGroups) {
      roles[group.role] = group._count.role;
    }

    return { totalUsers, activeUsers, totalTasks, completedTasks, roles };
  }
}
