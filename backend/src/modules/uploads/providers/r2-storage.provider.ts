import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import type {
  StorageProvider,
  UploadObjectInput,
  UploadObjectResult,
} from '../interfaces/storage-provider.interface';
import type { R2StorageOptions } from '../uploads.options';

@Injectable()
export class R2StorageProvider implements StorageProvider {
  public readonly name = 'r2';
  private client: S3Client | null = null;

  constructor(private readonly options: R2StorageOptions) {}

  public isConfigured(): boolean {
    return Boolean(
      this.options.accountId &&
        this.options.accessKeyId &&
        this.options.secretAccessKey &&
        this.options.bucketName &&
        this.options.publicUrl,
    );
  }

  public async uploadObject(input: UploadObjectInput): Promise<UploadObjectResult> {
    const client = this.getClient();
    const bucket = this.options.bucketName as string;
    const publicUrl = this.options.publicUrl as string;

    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: input.key,
        Body: input.body,
        ContentType: input.contentType,
        CacheControl: input.cacheControl ?? 'public, max-age=31536000, immutable',
      }),
    );

    return {
      key: input.key,
      url: `${publicUrl}/${input.key}`,
      contentType: input.contentType,
      size: input.body.byteLength,
    };
  }

  public async deleteObject(key: string): Promise<void> {
    const client = this.getClient();
    const bucket = this.options.bucketName as string;

    await client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
      }),
    );
  }

  private getClient(): S3Client {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableException(
        'Cloudflare R2 storage is not configured. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, and R2_PUBLIC_URL.',
      );
    }

    if (!this.client) {
      this.client = new S3Client({
        region: 'auto',
        endpoint: `https://${this.options.accountId}.r2.cloudflarestorage.com`,
        credentials: {
          accessKeyId: this.options.accessKeyId as string,
          secretAccessKey: this.options.secretAccessKey as string,
        },
      });
    }

    return this.client;
  }
}
