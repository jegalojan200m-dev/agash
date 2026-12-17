import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesService } from './categories.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('CategoriesService', () => {
  let service: CategoriesService;
  let prismaService: any;

  beforeEach(async () => {
    prismaService = {
      assetCategory: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      asset: {
        count: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        {
          provide: PrismaService,
          useValue: prismaService,
        },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all categories', async () => {
      const mock = [{ id: 'cat-1', name: 'Laptops' }];
      prismaService.assetCategory.findMany.mockResolvedValueOnce(mock);

      const result = await service.findAll();
      expect(result).toEqual(mock);
    });
  });

  describe('findOne', () => {
    it('should return category when found', async () => {
      const mock = { id: 'cat-1', name: 'Laptops', assets: [], _count: { assets: 0 } };
      prismaService.assetCategory.findUnique.mockResolvedValueOnce(mock);

      const result = await service.findOne('cat-1');
      expect(result).toEqual(mock);
    });

    it('should throw NotFoundException when category not found', async () => {
      prismaService.assetCategory.findUnique.mockResolvedValueOnce(null);

      await expect(service.findOne('invalid-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create new category', async () => {
      prismaService.assetCategory.findUnique.mockResolvedValueOnce(null);
      prismaService.assetCategory.create.mockResolvedValueOnce({ id: 'cat-2', name: 'Monitors' });

      const result = await service.create({ name: 'Monitors' });
      expect(result.name).toBe('Monitors');
    });

    it('should throw ConflictException if category name already exists', async () => {
      prismaService.assetCategory.findUnique.mockResolvedValueOnce({ id: 'cat-1', name: 'Laptops' });

      await expect(service.create({ name: 'Laptops' })).rejects.toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('should toggle category active status', async () => {
      prismaService.assetCategory.findUnique.mockResolvedValueOnce({ id: 'cat-1', name: 'Laptops', active: true });
      prismaService.assetCategory.update.mockResolvedValueOnce({ id: 'cat-1', active: false });

      const result = await service.remove('cat-1');
      expect(result).toEqual({ id: 'cat-1', active: false });
    });
  });
});
