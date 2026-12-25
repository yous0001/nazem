import { BadRequestException, PayloadTooLargeException } from '@nestjs/common';
import type {
  StorageProvider,
  UploadObjectInput,
  UploadObjectResult,
} from '../interfaces/storage-provider.interface';
import { ALLOWED_IMAGE_MIME_TYPES, type UploadsModuleOptions } from '../uploads.options';
import { UploadsService } from '../uploads.service';

class MockStorageProvider implements StorageProvider {
  public readonly name = 'mock';
  public lastInput: UploadObjectInput | null = null;

  public isConfigured(): boolean {
    return true;
  }

  public async uploadObject(input: UploadObjectInput): Promise<UploadObjectResult> {
    this.lastInput = input;
    return {
      key: input.key,
      url: `https://cdn.example.com/${input.key}`,
      contentType: input.contentType,
      size: input.body.byteLength,
    };
  }

  public async deleteObject(): Promise<void> {
    return;
  }
}

describe('UploadsService', () => {
  const options: UploadsModuleOptions = {
    provider: 'r2',
    maxFileSizeBytes: 1024,
    allowedImageMimeTypes: ALLOWED_IMAGE_MIME_TYPES,
    r2: {},
  };

  it('rejects missing files', async () => {
    const service = new UploadsService(new MockStorageProvider(), options);
    await expect(service.uploadImage('user-1', undefined, 'avatars')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rejects unsupported MIME types', async () => {
    const service = new UploadsService(new MockStorageProvider(), options);
    await expect(
      service.uploadImage(
        'user-1',
        {
          originalname: 'doc.pdf',
          mimetype: 'application/pdf',
          size: 10,
          buffer: Buffer.from('hello'),
        },
        'avatars',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects files larger than maxFileSizeBytes', async () => {
    const service = new UploadsService(new MockStorageProvider(), options);
    await expect(
      service.uploadImage(
        'user-1',
        {
          originalname: 'big.png',
          mimetype: 'image/png',
          size: 2048,
          buffer: Buffer.alloc(2048),
        },
        'avatars',
      ),
    ).rejects.toThrow(PayloadTooLargeException);
  });

  it('uploads valid image with safe scoped key', async () => {
    const provider = new MockStorageProvider();
    const service = new UploadsService(provider, options);

    const result = await service.uploadImage(
      'user-123',
      {
        originalname: '../evil.png',
        mimetype: 'image/png',
        size: 12,
        buffer: Buffer.from('fake-png-bin'),
      },
      'avatars',
    );

    expect(result.key).toMatch(/^avatars\/user-123\/[0-9a-f-]+\.png$/);
    expect(result.url).toBe(`https://cdn.example.com/${result.key}`);
    expect(result.contentType).toBe('image/png');
    expect(result.size).toBe(12);
    expect(provider.lastInput?.key).toBe(result.key);
  });
});
