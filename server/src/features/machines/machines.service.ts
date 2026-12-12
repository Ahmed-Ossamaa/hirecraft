import {
  Injectable,
  Inject,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import {
  MACHINE_REPOSITORY,
  type MachineRepositoryInterface,
} from './domain/machine.repo.interface';
import { Order, PageOptionsDto } from '@/common/pagination/page-options.dto';
import { CreateMachineDto } from './dto/create-machine.dto';
import { UpdateMachineDto } from './dto/update-machine.dto';
import { Machine } from './domain/machine.entity';
import { MachineInUseError } from './domain/errors/machine-in-use.error';
import { RedisCacheService } from '@/common/redis/redis-cache.service';
import type { PaginatedResult } from '@/common/pagination/paginated-results';
import { MACHINE_CATALOG_CACHE_KEY } from './constants/machines-cache.constants';
const CATALOG_TTL_SECONDS = 60 * 60;

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isMachinePage(value: unknown): value is PaginatedResult<Machine> {
  if (!isRecord(value)) return false;
  const page = value;
  return (
    Array.isArray(page.data) &&
    typeof page.total === 'number' &&
    page.page === 1 &&
    page.limit === 100 &&
    typeof page.totalPages === 'number' &&
    page.data.every(
      (machine) =>
        isRecord(machine) &&
        typeof machine.id === 'string' &&
        typeof machine.nameEn === 'string' &&
        typeof machine.nameAr === 'string' &&
        typeof machine.categoryId === 'string',
    )
  );
}

@Injectable()
export class MachinesService {
  constructor(
    @Inject(MACHINE_REPOSITORY)
    private readonly machineRepository: MachineRepositoryInterface,
    private readonly cache: RedisCacheService,
  ) {}

  async findAll(
    options: PageOptionsDto,
    categoryId?: string,
    searchQuery?: string,
  ) {
    if (
      options.page === 1 &&
      options.limit === 100 &&
      (options.order === undefined || options.order === Order.DESC) &&
      !options.sortBy &&
      !categoryId &&
      !searchQuery?.trim()
    ) {
      return this.cache.getOrSet(
        MACHINE_CATALOG_CACHE_KEY,
        CATALOG_TTL_SECONDS,
        () => this.machineRepository.findAll(options, categoryId, searchQuery),
        isMachinePage,
      );
    }
    return this.machineRepository.findAll(options, categoryId, searchQuery);
  }

  async findById(id: string) {
    const machine = await this.machineRepository.findById(id);
    if (!machine) {
      throw new NotFoundException(`Machine with ID ${id} not found`);
    }
    return machine;
  }

  async create(dto: CreateMachineDto): Promise<Machine> {
    const machine = await this.machineRepository.create(dto);
    await this.cache.delete(MACHINE_CATALOG_CACHE_KEY);
    return machine;
  }

  async update(id: string, dto: UpdateMachineDto): Promise<void> {
    const updated = await this.machineRepository.update(id, dto);
    if (!updated) {
      throw new NotFoundException(`Machine with ID ${id} not found`);
    }
    await this.cache.delete(MACHINE_CATALOG_CACHE_KEY);
  }

  async delete(id: string): Promise<void> {
    try {
      const deleted = await this.machineRepository.delete(id);
      if (!deleted) {
        throw new NotFoundException(`Machine with ID ${id} not found`);
      }
      await this.cache.delete(MACHINE_CATALOG_CACHE_KEY);
    } catch (error) {
      if (error instanceof MachineInUseError) {
        throw new ConflictException(
          'Cannot delete this machine because it is associated with existing jobs.',
        );
      }

      throw error;
    }
  }
}
