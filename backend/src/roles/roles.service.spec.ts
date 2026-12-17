import { Test, TestingModule } from '@nestjs/testing';
import { RolesService } from './roles.service';
import { PrismaService } from '../prisma/prisma.service';
import { ConflictException, NotFoundException } from '@nestjs/common';

describe('RolesService', () => {
  let service: RolesService;
  let prismaService: any;

  beforeEach(async () => {
    prismaService = {
      role: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesService,
        {
          provide: PrismaService,
          useValue: prismaService,
        },
      ],
    }).compile();

    service = module.get<RolesService>(RolesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return array of roles', async () => {
      const mockRoles = [{ id: '1', name: 'ADMIN', _count: { users: 2 } }];
      prismaService.role.findMany.mockResolvedValueOnce(mockRoles);

      const result = await service.findAll();
      expect(result).toEqual(mockRoles);
    });
  });

  describe('findOne', () => {
    it('should return role when found', async () => {
      const mockRole = { id: '1', name: 'ADMIN', users: [] };
      prismaService.role.findUnique.mockResolvedValueOnce(mockRole);

      const result = await service.findOne('1');
      expect(result).toEqual(mockRole);
    });

    it('should throw NotFoundException when role does not exist', async () => {
      prismaService.role.findUnique.mockResolvedValueOnce(null);

      await expect(service.findOne('999')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create new role if name does not exist', async () => {
      prismaService.role.findUnique.mockResolvedValueOnce(null);
      prismaService.role.create.mockResolvedValueOnce({ id: '2', name: 'AUDITOR', description: 'Auditor role' });

      const result = await service.create({ name: 'Auditor', description: 'Auditor role' });
      expect(result.name).toBe('AUDITOR');
    });

    it('should throw ConflictException if role already exists', async () => {
      prismaService.role.findUnique.mockResolvedValueOnce({ id: '1', name: 'ADMIN' });

      await expect(service.create({ name: 'ADMIN' })).rejects.toThrow(ConflictException);
    });
  });
});
