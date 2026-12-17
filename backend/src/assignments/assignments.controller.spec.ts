import { Test, TestingModule } from '@nestjs/testing';
import { AssignmentsController } from './assignments.controller';
import { AssignmentsService } from './assignments.service';

describe('AssignmentsController', () => {
  let controller: AssignmentsController;
  let service: any;

  beforeEach(async () => {
    service = {
      findAll: jest.fn().mockResolvedValue({ items: [], total: 0 }),
      findOne: jest.fn().mockResolvedValue({ id: 'asgn-1' }),
      create: jest.fn().mockResolvedValue({ id: 'asgn-1' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AssignmentsController],
      providers: [
        {
          provide: AssignmentsService,
          useValue: service,
        },
      ],
    }).compile();

    controller = module.get<AssignmentsController>(AssignmentsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return assignments', async () => {
    const res = await controller.findAll({});
    expect(res).toEqual({ items: [], total: 0 });
  });

  it('should find assignment by id', async () => {
    const res = await controller.findOne('asgn-1');
    expect(res.id).toBe('asgn-1');
  });

  it('should create assignment', async () => {
    const req = { user: { sub: 'admin-1' } };
    const res = await controller.create({ assetId: 'ast-1', employeeId: 'emp-1' }, req);
    expect(res.id).toBe('asgn-1');
  });
});
