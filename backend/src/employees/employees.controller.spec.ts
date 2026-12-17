import { Test, TestingModule } from '@nestjs/testing';
import { EmployeesController } from './employees.controller';
import { EmployeesService } from './employees.service';
import { RolesGuard } from '../auth/guards/roles.guard';

describe('EmployeesController', () => {
  let controller: EmployeesController;
  let service: any;

  beforeEach(async () => {
    service = {
      findAll: jest.fn().mockResolvedValue({ items: [], total: 0 }),
      findOne: jest.fn().mockResolvedValue({ id: '1', firstName: 'John' }),
      create: jest.fn().mockResolvedValue({ id: '1', firstName: 'John' }),
      update: jest.fn().mockResolvedValue({ id: '1', firstName: 'Johnny' }),
      remove: jest.fn().mockResolvedValue({ id: '1' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmployeesController],
      providers: [
        {
          provide: EmployeesService,
          useValue: service,
        },
      ],
    })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<EmployeesController>(EmployeesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should list employees', async () => {
    const res = await controller.findAll({});
    expect(res).toEqual({ items: [], total: 0 });
  });

  it('should find employee by id', async () => {
    const res = await controller.findOne('1');
    expect(res.id).toBe('1');
  });

  it('should create employee', async () => {
    const res = await controller.create({
      employeeCode: 'EMP001',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      department: 'HR',
      designation: 'Recruiter',
    });
    expect(res.firstName).toBe('John');
  });

  it('should update employee', async () => {
    const res = await controller.update('1', { firstName: 'Johnny' });
    expect(res.firstName).toBe('Johnny');
  });
});
