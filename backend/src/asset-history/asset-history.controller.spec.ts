import { Test, TestingModule } from '@nestjs/testing';
import { AssetHistoryController } from './asset-history.controller';
import { AssetHistoryService } from './asset-history.service';

describe('AssetHistoryController', () => {
  let controller: AssetHistoryController;
  let service: any;

  beforeEach(async () => {
    service = {
      findAll: jest.fn().mockResolvedValue([{ id: '1', action: 'CREATED' }]),
      findByAsset: jest.fn().mockResolvedValue([{ id: '1', action: 'ASSIGNED' }]),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AssetHistoryController],
      providers: [
        {
          provide: AssetHistoryService,
          useValue: service,
        },
      ],
    }).compile();

    controller = module.get<AssetHistoryController>(AssetHistoryController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should list all history events', async () => {
    const res = await controller.findAll(10);
    expect(res).toEqual([{ id: '1', action: 'CREATED' }]);
    expect(service.findAll).toHaveBeenCalledWith(10);
  });

  it('should return asset history events', async () => {
    const res = await controller.findByAsset('asset-1');
    expect(res).toEqual([{ id: '1', action: 'ASSIGNED' }]);
    expect(service.findByAsset).toHaveBeenCalledWith('asset-1');
  });
});
