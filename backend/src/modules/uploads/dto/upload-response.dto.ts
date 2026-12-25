import { ApiProperty } from '@nestjs/swagger';

export class UploadResponseDto {
  @ApiProperty({ example: 'avatars/550e8400-e29b-41d4-a716-446655440000/9f1c2e.webp' })
  key!: string;

  @ApiProperty({ example: 'https://cdn.nazem.app/avatars/550e8400/9f1c2e.webp' })
  url!: string;

  @ApiProperty({ example: 'image/webp' })
  contentType!: string;

  @ApiProperty({ example: 48210 })
  size!: number;
}
