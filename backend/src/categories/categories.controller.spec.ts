import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';
import { RolesGuard } from '../auth/guards/roles.guard';

describe('CategoriesController', () => {
  let controller: CategoriesController;
  let categoriesService: any;

  beforeEach(async () => {
    categoriesService = {
      findAll: jest.fn().mockResolvedValue([{ id: '1', name: 'Laptops' }]),
      findOne: jest.fn().mockResolvedValue({ id: '1', name: 'Laptops' }),
      create: jest.fn().mockResolvedValue({ id: '2', name: 'Accessories' }),
      update: jest.fn().mockResolvedValue({ id: '1', name: 'Updated Laptops' }),
      remove: jest.fn().mockResolvedValue({ id: '1' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoriesController],
      providers: [
        {
          provide: CategoriesService,
          useValue: categoriesService,
        },
      ],
    })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<CategoriesController>(CategoriesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should list all categories', async () => {
    const res = await controller.findAll();
    expect(res).toEqual([{ id: '1', name: 'Laptops' }]);
  });

  it('should find one category', async () => {
    const res = await controller.findOne('1');
    expect(res).toEqual({ id: '1', name: 'Laptops' });
  });

  it('should create category', async () => {
    const res = await controller.create({ name: 'Accessories' });
    expect(res).toEqual({ id: '2', name: 'Accessories' });
  });

  it('should update category via PATCH', async () => {
    const res = await controller.update('1', { name: 'Updated Laptops' });
    expect(res).toEqual({ id: '1', name: 'Updated Laptops' });
  });
});
