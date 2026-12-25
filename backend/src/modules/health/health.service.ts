import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import type { HealthResponseDto } from './dto/health-response.dto';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  public async getStatus(): Promise<HealthResponseDto> {
    let database: HealthResponseDto['database'] = 'unconfigured';
    if (process.env.DATABASE_URL) {
      const reachable = await this.prisma.isDatabaseReachable();
      database = reachable ? 'connected' : 'disconnected';
    }

    return {
      status: 'ok',
      service: 'nazem-backend',
      timestamp: new Date().toISOString(),
      database,
    };
  }
}
