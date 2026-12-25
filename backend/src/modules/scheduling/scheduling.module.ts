import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { SchedulingController } from './controllers/scheduling.controller';
import { SchedulingRepository } from './repositories/scheduling.repository';
import { SchedulingService } from './services/scheduling.service';

@Module({
  imports: [AuthModule],
  controllers: [SchedulingController],
  providers: [SchedulingService, SchedulingRepository],
  exports: [SchedulingService],
})
export class SchedulingModule {}
