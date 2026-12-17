import { Test, TestingModule } from '@nestjs/testing';
import { AssignmentsService } from './assignments.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { AssetStatus, EmployeeStatus } from '@prisma/client';

describe('AssignmentsService', () => {
  let service: AssignmentsService;
  let prismaService: any;

  beforeEach(async () => {
    prismaService = {
      assetAssignment: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
      },
      employee: {
        findUnique: jest.fn(),
      },
      asset: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      assetHistory: {
        create: jest.fn(),
      },
      $transaction: jest.fn(async (cb) => cb(prismaService)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AssignmentsService,
        {
          provide: PrismaService,
          useValue: prismaService,
        },
      ],
    }).compile();

    service = module.get<AssignmentsService>(AssignmentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated assignments', async () => {
      prismaService.assetAssignment.count.mockResolvedValueOnce(1);
      prismaService.assetAssignment.findMany.mockResolvedValueOnce([{ id: 'asgn-1' }]);

      const res = await service.findAll({});
      expect(res.total).toBe(1);
      expect(res.items.length).toBe(1);
    });
  });

  describe('findOne', () => {
    it('should return assignment by id', async () => {
      prismaService.assetAssignment.findUnique.mockResolvedValueOnce({ id: 'asgn-1' });

      const res = await service.findOne('asgn-1');
      expect(res.id).toBe('asgn-1');
    });

    it('should throw NotFoundException if not found', async () => {
      prismaService.assetAssignment.findUnique.mockResolvedValueOnce(null);

      await expect(service.findOne('invalid')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should throw NotFoundException if employee not found', async () => {
      prismaService.employee.findUnique.mockResolvedValueOnce(null);

      await expect(
        service.create({ employeeId: 'emp-1', assetId: 'ast-1' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if employee is inactive', async () => {
      prismaService.employee.findUnique.mockResolvedValueOnce({
        id: 'emp-1',
        status: EmployeeStatus.INACTIVE,
        firstName: 'Jane',
        lastName: 'Doe',
      });

      await expect(
        service.create({ employeeId: 'emp-1', assetId: 'ast-1' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw ConflictException if asset is not AVAILABLE', async () => {
      prismaService.employee.findUnique.mockResolvedValueOnce({
        id: 'emp-1',
        status: EmployeeStatus.ACTIVE,
      });
      prismaService.asset.findUnique.mockResolvedValueOnce({
        id: 'ast-1',
        assetCode: 'AST01',
        name: 'Laptop',
        status: AssetStatus.ASSIGNED,
        assignments: [],
      });

      await expect(
        service.create({ employeeId: 'emp-1', assetId: 'ast-1' }),
      ).rejects.toThrow(ConflictException);
    });
  });
});
//je