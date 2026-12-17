import { Test, TestingModule } from '@nestjs/testing';
import { HealthService } from './health.service';
import { PrismaService } from '../prisma/prisma.service';

describe('HealthService', () => {
  let service: HealthService;
  let prismaService: any;

  beforeEach(async () => {
    prismaService = {
      $queryRaw: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HealthService,
        {
          provide: PrismaService,
          useValue: prismaService,
        },
      ],
    }).compile();

    service = module.get<HealthService>(HealthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return ok when database responds', async () => {
    prismaService.$queryRaw.mockResolvedValueOnce([{ 1: 1 }]);
    const result = await service.check();
    expect(result.status).toBe('ok');
    expect(result.database.status).toBe('connected');
    expect(typeof result.database.latencyMs).toBe('number');
  });

  it('should return degraded when database throws', async () => {
    prismaService.$queryRaw.mockRejectedValueOnce(new Error('DB unreachable'));
    const result = await service.check();
    expect(result.status).toBe('degraded');
    expect(result.database.status).toBe('error');
    expect(result.database.latencyMs).toBeNull();
  });
});
