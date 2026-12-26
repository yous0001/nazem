import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnvironment } from './core/config/env.validation';
import { PrismaModule } from './core/database/prisma.module';
import { AdminModule } from './modules/admin/admin.module';
import { AuthModule } from './modules/auth/auth.module';
import { FocusModule } from './modules/focus/focus.module';
import { HealthModule } from './modules/health/health.module';
import { MailModule } from './modules/mail/mail.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { OrganizationModule } from './modules/organization/organization.module';
import { PreferencesModule } from './modules/preferences/preferences.module';
import { SchedulingModule } from './modules/scheduling/scheduling.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnvironment,
    }),
    PrismaModule,
    MailModule,
    AuthModule,
    AdminModule,
    PreferencesModule,
    OrganizationModule,
    TasksModule,
    SchedulingModule,
    FocusModule,
    UploadsModule,
    UsersModule,
    NotificationsModule,
    HealthModule,
  ],
})
export class AppModule {}
