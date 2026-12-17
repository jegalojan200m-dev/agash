import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { AssetsService } from './assets.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('AssetsService', () => {
  let service: AssetsService;
  let prismaService: any;

  beforeEach(async () => {
    prismaService = {
      asset: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      assetCategory: {
        findUnique: jest.fn(),
      },
      assetHistory: {
        create: jest.fn(),
        findMany: jest.fn(),
      },
      assetAssignment: {
        count: jest.fn().mockResolvedValue(0 as never),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AssetsService,
        {
          provide: PrismaService,
          useValue: prismaService,
        },
      ],
    }).compile();

    service = module.get<AssetsService>(AssetsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated assets list', async () => {
      prismaService.asset.count.mockResolvedValue(1);
      prismaService.asset.findMany.mockResolvedValueOnce([
        { id: '1', assetCode: 'AST-001', name: 'MacBook Pro', assignments: [] },
      ]);

      const result = await service.findAll({});
      expect(result.total).toBe(1);
      expect(result.items.length).toBe(1);
      expect(result.items[0].currentAssignment).toBeNull();
    });
  });

  describe('findOne', () => {
    it('should return asset by id', async () => {
      const mockAsset = { id: '1', assetCode: 'AST-001', assignments: [] };
      prismaService.asset.findUnique.mockResolvedValueOnce(mockAsset);

      const result = await service.findOne('1');
      expect(result.id).toBe('1');
    });

    it('should throw NotFoundException if asset not found', async () => {
      prismaService.asset.findUnique.mockResolvedValueOnce(null);

      await expect(service.findOne('invalid')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should throw ConflictException if asset code already exists', async () => {
      prismaService.asset.findUnique.mockResolvedValueOnce({ id: '1', assetCode: 'AST-001' });

      await expect(
        service.create({
          assetCode: 'AST-001',
          name: 'Laptop',
          categoryId: 'cat-1',
        } as any),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('should delete asset if no historical assignments exist', async () => {
      prismaService.asset.findUnique.mockResolvedValueOnce({ id: '1', assetCode: 'AST-001', status: 'AVAILABLE' });
      prismaService.asset.delete.mockResolvedValueOnce({ id: '1', assetCode: 'AST-001' });

      const res = await service.remove('1', 'admin-id');
      expect(res.id).toBe('1');
    });
  });
});
