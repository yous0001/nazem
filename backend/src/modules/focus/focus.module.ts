import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { FocusController } from './controllers/focus.controller';
import { FOCUS_MODULE_OPTIONS, type FocusModuleOptions, createFocusOptions } from './focus.options';
import { FocusRepository } from './repositories/focus.repository';
import { FocusService } from './services/focus.service';

@Module({
  imports: [AuthModule],
  controllers: [FocusController],
  providers: [
    {
      provide: FOCUS_MODULE_OPTIONS,
      useFactory: (): FocusModuleOptions => createFocusOptions(),
    },
    FocusRepository,
    FocusService,
  ],
  exports: [FocusService],
})
export class FocusModule {}
