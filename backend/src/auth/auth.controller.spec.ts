import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let service: any;

  beforeEach(async () => {
    service = {
      login: jest.fn().mockResolvedValue({ accessToken: 'tok', user: {} }),
      refreshToken: jest.fn().mockResolvedValue({ accessToken: 'new-tok' }),
      getProfile: jest.fn().mockResolvedValue({ id: 'u1', email: 'test@example.com' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: service,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should call login', async () => {
    const dto = { email: 'test@example.com', password: 'pass' };
    const res = await controller.login(dto);
    expect(res.accessToken).toBe('tok');
    expect(service.login).toHaveBeenCalledWith(dto);
  });

  it('should call refreshToken', async () => {
    const res = await controller.refreshToken({ refreshToken: 'ref-tok' });
    expect(res.accessToken).toBe('new-tok');
    expect(service.refreshToken).toHaveBeenCalledWith('ref-tok');
  });

  it('should call getProfile', async () => {
    const res = await controller.getProfile('u1');
    expect(res.email).toBe('test@example.com');
    expect(service.getProfile).toHaveBeenCalledWith('u1');
  });
});
