import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { STORAGE_PROVIDER } from './interfaces/storage-provider.interface';
import { R2StorageProvider } from './providers/r2-storage.provider';
import { UploadsController } from './uploads.controller';
import {
  UPLOADS_MODULE_OPTIONS,
  type UploadsModuleOptions,
  createUploadsOptions,
} from './uploads.options';
import { UploadsService } from './uploads.service';

@Module({
  controllers: [UploadsController],
  providers: [
    {
      provide: UPLOADS_MODULE_OPTIONS,
      inject: [ConfigService],
      useFactory: (configService: ConfigService): UploadsModuleOptions =>
        createUploadsOptions(configService),
    },
    {
      provide: STORAGE_PROVIDER,
      inject: [UPLOADS_MODULE_OPTIONS],
      useFactory: (options: UploadsModuleOptions): R2StorageProvider =>
        new R2StorageProvider(options.r2),
    },
    UploadsService,
  ],
  exports: [UploadsService, STORAGE_PROVIDER, UPLOADS_MODULE_OPTIONS],
})
export class UploadsModule {}
