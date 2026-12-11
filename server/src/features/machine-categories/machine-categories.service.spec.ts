import { Test, TestingModule } from '@nestjs/testing';
import { MachineCategoriesService } from './machine-categories.service';
import { MACHINE_CATEGORY_REPOSITORY } from './domain/machine-category.repo.interface';
import { RedisCacheService } from '@/common/redis/redis-cache.service';

describe('MachineCategoriesService', () => {
  let service: MachineCategoriesService;
  const categoryRepository = {
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };
  const cache = {
    getOrSet: jest.fn((_key: string, _ttl: number, loader: () => unknown) =>
      loader(),
    ),
    delete: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MachineCategoriesService,
        {
          provide: MACHINE_CATEGORY_REPOSITORY,
          useValue: categoryRepository,
        },
        { provide: RedisCacheService, useValue: cache },
      ],
    }).compile();

    service = module.get<MachineCategoriesService>(MachineCategoriesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
