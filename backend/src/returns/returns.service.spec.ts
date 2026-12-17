import { Test, TestingModule } from '@nestjs/testing';
import { ReturnsService } from './returns.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { AssetCondition, AssetStatus } from '@prisma/client';

describe('ReturnsService', () => {
  let service: ReturnsService;
  let prismaService: any;

  beforeEach(async () => {
    prismaService = {
      assetAssignment: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      asset: {
        update: jest.fn(),
      },
      assetHistory: {
        create: jest.fn(),
      },
      $transaction: jest.fn(async (cb) => cb(prismaService)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReturnsService,
        {
          provide: PrismaService,
          useValue: prismaService,
        },
      ],
    }).compile();

    service = module.get<ReturnsService>(ReturnsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('processReturn', () => {
    it('should throw NotFoundException if assignment does not exist', async () => {
      prismaService.assetAssignment.findUnique.mockResolvedValueOnce(null);

      await expect(
        service.processReturn({ assignmentId: 'non-existent', condition: AssetCondition.GOOD }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if assignment is not ACTIVE', async () => {
      prismaService.assetAssignment.findUnique.mockResolvedValueOnce({
        id: 'asgn-1',
        status: 'RETURNED',
        returnedAt: new Date(),
      });

      await expect(
        service.processReturn({ assignmentId: 'asgn-1', condition: AssetCondition.GOOD }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should process return successfully', async () => {
      const mockAssignment = {
        id: 'asgn-1',
        status: 'ACTIVE',
        assetId: 'ast-1',
        employeeId: 'emp-1',
        employee: { firstName: 'John', lastName: 'Doe', employeeCode: 'EMP01' },
        asset: { id: 'ast-1', assetCode: 'AST01', name: 'Laptop' },
      };
      prismaService.assetAssignment.findUnique.mockResolvedValueOnce(mockAssignment);
      prismaService.assetAssignment.update.mockResolvedValueOnce({
        ...mockAssignment,
        status: 'RETURNED',
      });

      const res = await service.processReturn({
        assignmentId: 'asgn-1',
        condition: AssetCondition.GOOD,
      });

      expect(res.assignment.status).toBe('RETURNED');
    });
  });
});
