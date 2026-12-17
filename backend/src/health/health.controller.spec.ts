import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  let controller: HealthController;
  let healthService: any;

  beforeEach(async () => {
    healthService = {
      check: jest.fn().mockResolvedValue({
        status: 'ok',
        service: 'assetflow-backend',
        timestamp: new Date().toISOString(),
        uptimeSeconds: 120,
        database: { status: 'connected', latencyMs: 2 },
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HealthService,
          useValue: healthService,
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return health check result', async () => {
    const result = await controller.check();
    expect(result.status).toBe('ok');
    expect(healthService.check).toHaveBeenCalled();
  });
});
