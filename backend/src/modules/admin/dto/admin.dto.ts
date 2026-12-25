import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { IsBoolean, IsEnum } from 'class-validator';

export class UpdateUserRoleDto {
  @ApiProperty({ enum: UserRole })
  @IsEnum(UserRole)
  role!: UserRole;
}

export class UpdateUserStatusDto {
  @ApiProperty({ example: false })
  @IsBoolean()
  isActive!: boolean;
}

export class AdminUserResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() email!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ enum: UserRole }) role!: UserRole;
  @ApiProperty() isActive!: boolean;
  @ApiProperty() createdAt!: string;
}

export class AdminRoleCountsDto {
  @ApiProperty() USER!: number;
  @ApiProperty() ADMIN!: number;
  @ApiProperty() SUPERADMIN!: number;
}

export class AdminStatsResponseDto {
  @ApiProperty() totalUsers!: number;
  @ApiProperty() activeUsers!: number;
  @ApiProperty() totalTasks!: number;
  @ApiProperty() completedTasks!: number;
  @ApiProperty({ type: AdminRoleCountsDto }) roles!: AdminRoleCountsDto;
}
