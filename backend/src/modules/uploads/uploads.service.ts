import {
  BadRequestException,
  Inject,
  Injectable,
  PayloadTooLargeException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { UploadResponseDto } from './dto/upload-response.dto';
import {
  STORAGE_PROVIDER,
  type StorageProvider,
} from './interfaces/storage-provider.interface';
import {
  UPLOADS_MODULE_OPTIONS,
  type UploadsModuleOptions,
} from './uploads.options';

export interface UploadedFilePayload {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

const MIME_TO_EXTENSION: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

@Injectable()
export class UploadsService {
  constructor(
    @Inject(STORAGE_PROVIDER) private readonly storageProvider: StorageProvider,
    @Inject(UPLOADS_MODULE_OPTIONS) private readonly options: UploadsModuleOptions,
  ) {}

  public isStorageConfigured(): boolean {
    return this.storageProvider.isConfigured();
  }

  public async uploadImage(
    userId: string,
    file: UploadedFilePayload | undefined,
    folder = 'avatars',
  ): Promise<UploadResponseDto> {
    if (!file || !file.buffer || file.buffer.byteLength === 0) {
      throw new BadRequestException('An image file is required.');
    }

    if (!this.options.allowedImageMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Unsupported image format. Allowed types: ${this.options.allowedImageMimeTypes.join(', ')}.`,
      );
    }

    const byteLength = file.buffer.byteLength;
    if (byteLength > this.options.maxFileSizeBytes) {
      throw new PayloadTooLargeException(
        `File exceeds maximum allowed size of ${this.options.maxFileSizeBytes} bytes.`,
      );
    }

    const ext = MIME_TO_EXTENSION[file.mimetype] ?? 'bin';
    const safeFolder = folder.replace(/[^a-z0-9/_-]/gi, '').replace(/^\/+|\/+$/g, '') || 'uploads';
    const key = `${safeFolder}/${userId}/${randomUUID()}.${ext}`;

    return this.storageProvider.uploadObject({
      key,
      body: file.buffer,
      contentType: file.mimetype,
    });
  }

  public async deleteByKey(key: string): Promise<void> {
    if (!key) {
      return;
    }
    await this.storageProvider.deleteObject(key);
  }
}
