import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { UserRole } from '@prisma/client';
import type { AuthenticatedUser } from '../../../common/types/auth.types';
import type { AdminStatsResponseDto, AdminUserResponseDto } from '../dto/admin.dto';
import { AdminRepository, type AdminUserRow } from '../repositories/admin.repository';

function toAdminUserResponse(user: AdminUserRow): AdminUserResponseDto {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt.toISOString(),
  };
}

@Injectable()
export class AdminService {
  constructor(private readonly repository: AdminRepository) {}

  public getStats(): Promise<AdminStatsResponseDto> {
    return this.repository.getStats();
  }

  public async listUsers(): Promise<AdminUserResponseDto[]> {
    const rows = await this.repository.listUsers();
    return rows.map(toAdminUserResponse);
  }

  public async updateUserRole(
    actor: AuthenticatedUser,
    targetUserId: string,
    role: UserRole,
  ): Promise<AdminUserResponseDto> {
    if (actor.role !== 'SUPERADMIN') {
      throw new ForbiddenException({
        code: 'SUPERADMIN_REQUIRED',
        message: 'Only superadmins can change user roles.',
      });
    }
    if (actor.id === targetUserId && role !== 'SUPERADMIN') {
      throw new ForbiddenException({
        code: 'CANNOT_DEMOTE_SELF',
        message: 'You cannot demote your own superadmin account.',
      });
    }

    const existing = await this.repository.findUserSummary(targetUserId);
    if (!existing) {
      throw new NotFoundException({ code: 'USER_NOT_FOUND', message: 'User not found.' });
    }

    const updated = await this.repository.updateUserRole(targetUserId, role);
    return toAdminUserResponse(updated);
  }

  public async updateUserStatus(
    actor: AuthenticatedUser,
    targetUserId: string,
    isActive: boolean,
  ): Promise<AdminUserResponseDto> {
    if (actor.id === targetUserId && !isActive) {
      throw new ForbiddenException({
        code: 'CANNOT_DEACTIVATE_SELF',
        message: 'You cannot deactivate your own account.',
      });
    }

    const existing = await this.repository.findUserSummary(targetUserId);
    if (!existing) {
      throw new NotFoundException({ code: 'USER_NOT_FOUND', message: 'User not found.' });
    }

    if (existing.role === 'SUPERADMIN' && actor.role !== 'SUPERADMIN') {
      throw new ForbiddenException({
        code: 'CANNOT_MODIFY_SUPERADMIN',
        message: 'Admins cannot modify a superadmin account.',
      });
    }

    const updated = await this.repository.updateUserStatus(targetUserId, isActive);
    return toAdminUserResponse(updated);
  }
}
