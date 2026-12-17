import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { RolesGuard } from '../auth/guards/roles.guard';

describe('UsersController', () => {
  let controller: UsersController;
  let service: any;

  beforeEach(async () => {
    service = {
      findAll: jest.fn().mockResolvedValue([{ id: '1', email: 'admin@gmail.com' }]),
      findOne: jest.fn().mockResolvedValue({ id: '1', email: 'admin@gmail.com' }),
      create: jest.fn().mockResolvedValue({ id: '2', email: 'user2@gmail.com' }),
      update: jest.fn().mockResolvedValue({ id: '2', firstName: 'Updated' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: service,
        },
      ],
    })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should list all users', async () => {
    const res = await controller.findAll();
    expect(res).toEqual([{ id: '1', email: 'admin@gmail.com' }]);
  });

  it('should find user by id', async () => {
    const res = await controller.findOne('1');
    expect(res.id).toBe('1');
  });

  it('should create user', async () => {
    const res = await controller.create({
      email: 'user2@gmail.com',
      password: 'Password@123',
      firstName: 'User',
      lastName: 'Two',
      roleId: 'role-1',
    });
    expect(res.id).toBe('2');
  });

  it('should update user and pass requesting user sub', async () => {
    const req = { user: { sub: 'admin-id' } };
    const res = await controller.update('2', { firstName: 'Updated' }, req);
    expect(res.firstName).toBe('Updated');
    expect(service.update).toHaveBeenCalledWith('2', { firstName: 'Updated' }, 'admin-id');
  });
});
