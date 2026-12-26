import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthModule } from '../auth/auth.module';
import { NotificationsController } from './controllers/notifications.controller';
import { NOTIFICATION_PROVIDER } from './interfaces/notification-provider.interface';
import {
  NOTIFICATIONS_MODULE_OPTIONS,
  type NotificationsModuleOptions,
  createNotificationsOptions,
} from './notifications.options';
import { WebPushProvider } from './providers/web-push.provider';
import { NotificationsRepository } from './repositories/notifications.repository';
import { NotificationsService } from './services/notifications.service';

@Module({
  imports: [AuthModule],
  controllers: [NotificationsController],
  providers: [
    {
      provide: NOTIFICATIONS_MODULE_OPTIONS,
      inject: [ConfigService],
      useFactory: (configService: ConfigService): NotificationsModuleOptions =>
        createNotificationsOptions(configService),
    },
    {
      provide: NOTIFICATION_PROVIDER,
      inject: [NOTIFICATIONS_MODULE_OPTIONS],
      useFactory: (options: NotificationsModuleOptions): WebPushProvider =>
        new WebPushProvider(options),
    },
    NotificationsRepository,
    NotificationsService,
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
