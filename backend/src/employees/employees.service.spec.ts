import { Test, TestingModule } from '@nestjs/testing';
import { EmployeesService } from './employees.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('EmployeesService', () => {
  let service: EmployeesService;
  let prismaService: any;

  beforeEach(async () => {
    prismaService = {
      employee: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmployeesService,
        {
          provide: PrismaService,
          useValue: prismaService,
        },
      ],
    }).compile();

    service = module.get<EmployeesService>(EmployeesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated list of employees', async () => {
      prismaService.employee.count.mockResolvedValueOnce(1);
      prismaService.employee.findMany.mockResolvedValueOnce([
        { id: 'emp-1', firstName: 'John', lastName: 'Doe' },
      ]);

      const result = await service.findAll({ page: 1, limit: 10 });
      expect(result.total).toBe(1);
      expect(result.items.length).toBe(1);
      expect(result.totalPages).toBe(1);
    });
  });

  describe('findOne', () => {
    it('should return employee if found', async () => {
      const mockEmp = { id: 'emp-1', firstName: 'John', assignments: [] };
      prismaService.employee.findUnique.mockResolvedValueOnce(mockEmp);

      const result = await service.findOne('emp-1');
      expect(result).toEqual(mockEmp);
    });

    it('should throw NotFoundException if employee not found', async () => {
      prismaService.employee.findUnique.mockResolvedValueOnce(null);

      await expect(service.findOne('invalid')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create an employee when valid', async () => {
      prismaService.employee.findUnique.mockResolvedValue(null);
      prismaService.employee.create.mockResolvedValueOnce({
        id: 'emp-1',
        employeeCode: 'EMP001',
        email: 'john@example.com',
      });

      const result = await service.create({
        employeeCode: 'EMP001',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        department: 'IT',
        designation: 'Engineer',
      });

      expect(result.employeeCode).toBe('EMP001');
    });

    it('should throw ConflictException if employee code exists', async () => {
      prismaService.employee.findUnique.mockResolvedValueOnce({ id: 'existing' });

      await expect(
        service.create({
          employeeCode: 'EMP001',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          department: 'IT',
          designation: 'Engineer',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('should throw ConflictException if employee has active assignments', async () => {
      prismaService.employee.findUnique.mockResolvedValueOnce({
        id: 'emp-1',
        assignments: [{ status: 'ACTIVE' }],
      });

      await expect(service.remove('emp-1')).rejects.toThrow(ConflictException);
    });

    it('should disable employee if no active assignments', async () => {
      prismaService.employee.findUnique.mockResolvedValueOnce({
        id: 'emp-1',
        status: 'ACTIVE',
        assignments: [],
      });
      prismaService.employee.update.mockResolvedValueOnce({ id: 'emp-1', status: 'INACTIVE' });

      const result = await service.remove('emp-1');
      expect(result).toEqual({ id: 'emp-1', status: 'INACTIVE' });
    });
  });
});
