import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { AssetHistoryService } from './asset-history.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AssetHistoryService', () => {
  let service: AssetHistoryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AssetHistoryService,
        {
          provide: PrismaService,
          useValue: {
            assetHistory: {
              findMany: jest.fn(),
              findUnique: jest.fn(),
              create: jest.fn(),
              count: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<AssetHistoryService>(AssetHistoryService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
