import type { ConfigService } from '@nestjs/config';

export interface R2StorageOptions {
  accountId?: string;
  accessKeyId?: string;
  secretAccessKey?: string;
  bucketName?: string;
  publicUrl?: string;
}

export interface UploadsModuleOptions {
  provider: 'r2';
  maxFileSizeBytes: number;
  allowedImageMimeTypes: readonly string[];
  r2: R2StorageOptions;
}

export const DEFAULT_MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MiB

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

export const UPLOADS_MODULE_OPTIONS = Symbol('UPLOADS_MODULE_OPTIONS');

export function createUploadsOptions(configService: ConfigService): UploadsModuleOptions {
  return {
    provider: 'r2',
    maxFileSizeBytes:
      configService.get<number>('UPLOADS_MAX_FILE_SIZE_BYTES') ?? DEFAULT_MAX_FILE_SIZE_BYTES,
    allowedImageMimeTypes: ALLOWED_IMAGE_MIME_TYPES,
    r2: {
      accountId: configService.get<string>('R2_ACCOUNT_ID')?.trim() || undefined,
      accessKeyId: configService.get<string>('R2_ACCESS_KEY_ID')?.trim() || undefined,
      secretAccessKey: configService.get<string>('R2_SECRET_ACCESS_KEY')?.trim() || undefined,
      bucketName: configService.get<string>('R2_BUCKET_NAME')?.trim() || undefined,
      publicUrl: configService.get<string>('R2_PUBLIC_URL')?.trim().replace(/\/+$/, '') || undefined,
    },
  };
}
