import { Test, TestingModule } from '@nestjs/testing';
import { AssetsController } from './assets.controller';
import { AssetsService } from './assets.service';
import { RolesGuard } from '../auth/guards/roles.guard';

describe('AssetsController', () => {
  let controller: AssetsController;
  let service: any;

  beforeEach(async () => {
    service = {
      findAll: jest.fn().mockResolvedValue({ items: [], total: 0 }),
      findOne: jest.fn().mockResolvedValue({ id: '1', assetCode: 'AST-001' }),
      getHistory: jest.fn().mockResolvedValue([]),
      create: jest.fn().mockResolvedValue({ id: '1', assetCode: 'AST-001' }),
      update: jest.fn().mockResolvedValue({ id: '1', name: 'Updated' }),
      remove: jest.fn().mockResolvedValue({ id: '1' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AssetsController],
      providers: [
        {
          provide: AssetsService,
          useValue: service,
        },
      ],
    })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<AssetsController>(AssetsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return assets', async () => {
    const res = await controller.findAll({});
    expect(res).toEqual({ items: [], total: 0 });
  });

  it('should find asset by id', async () => {
    const res = await controller.findOne('1');
    expect(res.id).toBe('1');
  });

  it('should return history', async () => {
    const res = await controller.getHistory('1');
    expect(res).toEqual([]);
  });

  it('should create asset', async () => {
    const req = { user: { sub: 'admin-id' } };
    const res = await controller.create({ assetCode: 'AST-001', name: 'MacBook' } as any, req);
    expect(res.assetCode).toBe('AST-001');
  });
});
