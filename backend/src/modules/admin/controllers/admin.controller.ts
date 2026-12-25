import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import type { AuthenticatedUser } from '../../../common/types/auth.types';
import {
  AdminStatsResponseDto,
  AdminUserResponseDto,
  UpdateUserRoleDto,
  UpdateUserStatusDto,
} from '../dto/admin.dto';
import { AdminService } from '../services/admin.service';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly service: AdminService) {}

  @Get('stats')
  @Roles('ADMIN', 'SUPERADMIN')
  @ApiOperation({ summary: 'Platform overview statistics (Admin / Superadmin)' })
  @ApiOkResponse({ type: AdminStatsResponseDto })
  public getStats(): Promise<AdminStatsResponseDto> {
    return this.service.getStats();
  }

  @Get('users')
  @Roles('ADMIN', 'SUPERADMIN')
  @ApiOperation({ summary: 'List platform users (Admin / Superadmin)' })
  @ApiOkResponse({ type: [AdminUserResponseDto] })
  public listUsers(): Promise<AdminUserResponseDto[]> {
    return this.service.listUsers();
  }

  @Patch('users/:id/role')
  @Roles('SUPERADMIN')
  @ApiOperation({ summary: 'Update a user role (Superadmin only)' })
  @ApiOkResponse({ type: AdminUserResponseDto })
  public updateUserRole(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) userId: string,
    @Body() dto: UpdateUserRoleDto,
  ): Promise<AdminUserResponseDto> {
    return this.service.updateUserRole(actor, userId, dto.role);
  }

  @Patch('users/:id/status')
  @Roles('ADMIN', 'SUPERADMIN')
  @ApiOperation({ summary: 'Activate or deactivate a user account (Admin / Superadmin)' })
  @ApiOkResponse({ type: AdminUserResponseDto })
  public updateUserStatus(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) userId: string,
    @Body() dto: UpdateUserStatusDto,
  ): Promise<AdminUserResponseDto> {
    return this.service.updateUserStatus(actor, userId, dto.isActive);
  }
}
