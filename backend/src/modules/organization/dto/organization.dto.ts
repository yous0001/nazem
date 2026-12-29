import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, Matches, MaxLength, MinLength } from 'class-validator';

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export class CreateSpaceDto {
  @ApiProperty({ example: 'Personal' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name!: string;

  @ApiPropertyOptional({ example: '#2563eb' })
  @IsOptional()
  @Matches(HEX_COLOR)
  color?: string;

  @ApiPropertyOptional({ example: 'home' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  icon?: string;
}

export class CreateProjectDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  spaceId!: string;

  @ApiProperty({ example: 'Nazem MVP' })
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @ApiPropertyOptional({ example: '#0284c7' })
  @IsOptional()
  @Matches(HEX_COLOR)
  color?: string;
}

export class CreateCategoryDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  spaceId?: string;

  @ApiProperty({ example: 'Deep Work' })
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name!: string;

  @ApiPropertyOptional({ example: '#059669' })
  @IsOptional()
  @Matches(HEX_COLOR)
  color?: string;

  @ApiPropertyOptional({ example: 'briefcase' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  icon?: string;
}

export class UpdateCategoryDto {
  @ApiPropertyOptional({ example: 'Deep Work' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name?: string;

  @ApiPropertyOptional({ example: '#059669' })
  @IsOptional()
  @Matches(HEX_COLOR)
  color?: string;

  @ApiPropertyOptional({ example: 'briefcase', nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  icon?: string | null;
}

export class CreateTagDto {
  @ApiProperty({ example: 'urgent' })
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  name!: string;

  @ApiPropertyOptional({ example: '#dc2626' })
  @IsOptional()
  @Matches(HEX_COLOR)
  color?: string;
}

export class SpaceResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() name!: string;
  @ApiPropertyOptional({ nullable: true }) color!: string | null;
  @ApiPropertyOptional({ nullable: true }) icon!: string | null;
  @ApiProperty() isDefault!: boolean;
  @ApiPropertyOptional({ nullable: true }) archivedAt!: string | null;
}

export class ProjectResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ format: 'uuid' }) spaceId!: string;
  @ApiProperty() name!: string;
  @ApiPropertyOptional({ nullable: true }) color!: string | null;
  @ApiPropertyOptional({ nullable: true }) archivedAt!: string | null;
}

export class CategoryResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ format: 'uuid' }) spaceId!: string;
  @ApiProperty() name!: string;
  @ApiPropertyOptional({ nullable: true }) color!: string | null;
  @ApiPropertyOptional({ nullable: true }) icon!: string | null;
}

export class TagResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() name!: string;
  @ApiPropertyOptional({ nullable: true }) color!: string | null;
}
