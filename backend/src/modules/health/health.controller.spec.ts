import { Test } from '@nestjs/testing';
import { PrismaService } from '../../core/database/prisma.service';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  it('returns service status and unconfigured database when DATABASE_URL is unset', async () => {
    const previousUrl = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;

    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        HealthService,
        {
          provide: PrismaService,
          useValue: {
            isDatabaseReachable: jest.fn().mockResolvedValue(false),
          },
        },
      ],
    }).compile();

    const controller = moduleRef.get(HealthController);
    const result = await controller.getHealth();

    expect(result.status).toBe('ok');
    expect(result.service).toBe('nazem-backend');
    expect(result.database).toBe('unconfigured');
    expect(typeof result.timestamp).toBe('string');

    if (previousUrl !== undefined) {
      process.env.DATABASE_URL = previousUrl;
    }
  });
});
