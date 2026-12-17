import { Test, TestingModule } from '@nestjs/testing';
import { RolesController } from './roles.controller';
import { RolesService } from './roles.service';
import { RolesGuard } from '../auth/guards/roles.guard';

describe('RolesController', () => {
  let controller: RolesController;
  let rolesService: any;

  beforeEach(async () => {
    rolesService = {
      findAll: jest.fn().mockResolvedValue([{ id: '1', name: 'ADMIN' }]),
      findOne: jest.fn().mockResolvedValue({ id: '1', name: 'ADMIN' }),
      create: jest.fn().mockResolvedValue({ id: '2', name: 'MANAGER' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RolesController],
      providers: [
        {
          provide: RolesService,
          useValue: rolesService,
        },
      ],
    })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<RolesController>(RolesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should list all roles', async () => {
    const result = await controller.findAll();
    expect(result).toEqual([{ id: '1', name: 'ADMIN' }]);
    expect(rolesService.findAll).toHaveBeenCalled();
  });

  it('should find one role by ID', async () => {
    const result = await controller.findOne('1');
    expect(result).toEqual({ id: '1', name: 'ADMIN' });
    expect(rolesService.findOne).toHaveBeenCalledWith('1');
  });

  it('should create a role', async () => {
    const dto = { name: 'MANAGER', description: 'Manager role' };
    const result = await controller.create(dto);
    expect(result).toEqual({ id: '2', name: 'MANAGER' });
    expect(rolesService.create).toHaveBeenCalledWith(dto);
  });
});
