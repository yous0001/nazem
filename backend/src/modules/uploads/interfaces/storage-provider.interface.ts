export interface UploadObjectInput {
  key: string;
  body: Buffer;
  contentType: string;
  cacheControl?: string;
}

export interface UploadObjectResult {
  key: string;
  url: string;
  contentType: string;
  size: number;
}

export interface StorageProvider {
  readonly name: string;
  isConfigured(): boolean;
  uploadObject(input: UploadObjectInput): Promise<UploadObjectResult>;
  deleteObject(key: string): Promise<void>;
}

export const STORAGE_PROVIDER = Symbol('STORAGE_PROVIDER');
