import { Test, TestingModule } from '@nestjs/testing';
import { MachinesService } from './machines.service';
import { MACHINE_REPOSITORY } from './domain/machine.repo.interface';
import { RedisCacheService } from '@/common/redis/redis-cache.service';
import { Order, PageOptionsDto } from '@/common/pagination/page-options.dto';
import { MACHINE_CATALOG_CACHE_KEY } from './constants/machines-cache.constants';

describe('MachinesService', () => {
  let service: MachinesService;
  const machineRepository = {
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
        MachinesService,
        { provide: MACHINE_REPOSITORY, useValue: machineRepository },
        { provide: RedisCacheService, useValue: cache },
      ],
    }).compile();

    service = module.get<MachinesService>(MachinesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should rethrow unexpected repository errors when deleting a machine', async () => {
    const error = new Error('Unexpected repository failure');
    machineRepository.delete.mockRejectedValue(error);

    await expect(service.delete('machine-1')).rejects.toBe(error);
  });

  it('uses cache only for the confirmed first-page 100-item catalog request', async () => {
    const page = {
      data: [],
      total: 0,
      page: 1,
      limit: 100,
      totalPages: 0,
    };
    machineRepository.findAll.mockResolvedValue(page);
    const pageOptions = Object.assign(new PageOptionsDto(), {
      page: 1,
      limit: 100,
      order: Order.DESC,
    });
    await service.findAll(pageOptions);
    expect(cache.getOrSet).toHaveBeenCalledWith(
      MACHINE_CATALOG_CACHE_KEY,
      3600,
      expect.any(Function),
      expect.any(Function),
    );

    await service.findAll(pageOptions, undefined, 'excavator');
    expect(machineRepository.findAll).toHaveBeenCalledTimes(2);
    expect(cache.getOrSet).toHaveBeenCalledTimes(1);
  });
});
