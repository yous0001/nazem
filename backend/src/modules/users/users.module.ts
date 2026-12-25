import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { UploadsModule } from '../uploads/uploads.module';
import { UsersController } from './controllers/users.controller';
import { UsersRepository } from './repositories/users.repository';
import { UsersService } from './services/users.service';
import { USERS_MODULE_OPTIONS, type UsersModuleOptions, createUsersOptions } from './users.options';

@Module({
  imports: [AuthModule, UploadsModule],
  controllers: [UsersController],
  providers: [
    {
      provide: USERS_MODULE_OPTIONS,
      useFactory: (): UsersModuleOptions => createUsersOptions(),
    },
    UsersRepository,
    UsersService,
  ],
  exports: [UsersService],
})
export class UsersModule {}
