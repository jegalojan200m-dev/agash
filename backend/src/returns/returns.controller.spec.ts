import { Test, TestingModule } from '@nestjs/testing';
import { ReturnsController } from './returns.controller';
import { ReturnsService } from './returns.service';
import { AssetCondition } from '@prisma/client';

describe('ReturnsController', () => {
  let controller: ReturnsController;
  let service: any;

  beforeEach(async () => {
    service = {
      processReturn: jest.fn().mockResolvedValue({ id: 'asgn-1', status: 'RETURNED' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReturnsController],
      providers: [
        {
          provide: ReturnsService,
          useValue: service,
        },
      ],
    }).compile();

    controller = module.get<ReturnsController>(ReturnsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should call processReturn', async () => {
    const req = { user: { sub: 'admin-1' } };
    const dto = { assignmentId: 'asgn-1', condition: AssetCondition.GOOD };
    const res = await controller.create(dto, req);
    expect(res.assignment.status).toBe('RETURNED');
    expect(service.processReturn).toHaveBeenCalledWith(dto, 'admin-1');
  });
});
