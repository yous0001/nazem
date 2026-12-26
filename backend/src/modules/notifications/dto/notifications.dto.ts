import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsString, IsUrl, MaxLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class PushKeysDto {
  @ApiProperty()
  @IsString()
  @MaxLength(512)
  p256dh!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(512)
  auth!: string;
}

export class SubscribePushDto {
  @ApiProperty()
  @IsUrl({ require_protocol: true, protocols: ['https'] })
  @MaxLength(2048)
  endpoint!: string;

  @ApiProperty({ type: PushKeysDto })
  @IsObject()
  @ValidateNested()
  @Type(() => PushKeysDto)
  keys!: PushKeysDto;
}

export class UnsubscribePushDto {
  @ApiProperty()
  @IsString()
  @MaxLength(2048)
  endpoint!: string;
}

export class PublicKeyResponseDto {
  @ApiPropertyOptional({ nullable: true })
  publicKey!: string | null;

  @ApiProperty()
  configured!: boolean;
}

export class DispatchRemindersResponseDto {
  @ApiProperty()
  checked!: number;

  @ApiProperty()
  sent!: number;

  @ApiProperty()
  expiredRemoved!: number;
}
