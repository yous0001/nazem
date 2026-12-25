import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { IsOptional, IsString, IsUrl, MaxLength, MinLength } from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Yousef', minLength: 1, maxLength: 120 })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional({
    example: 'https://cdn.nazem.app/avatars/user-id/file.webp',
    nullable: true,
  })
  @IsOptional()
  @IsUrl({ require_protocol: true, protocols: ['https', 'http'] })
  @MaxLength(2048)
  avatarUrl?: string | null;
}

export class UserProfileResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id!: string;

  @ApiProperty({ example: 'yousef@nazem.app' })
  email!: string;

  @ApiProperty({ example: 'Yousef' })
  name!: string;

  @ApiProperty({ enum: UserRole, example: UserRole.USER })
  role!: UserRole;

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiPropertyOptional({ nullable: true, example: 'https://cdn.nazem.app/avatars/u/1.webp' })
  avatarUrl!: string | null;

  @ApiProperty({ example: '2026-12-26T00:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-12-26T00:00:00.000Z' })
  updatedAt!: string;
}
