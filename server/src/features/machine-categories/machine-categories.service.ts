import {
  Injectable,
  Inject,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import {
  MACHINE_CATEGORY_REPOSITORY,
  type MachineCategoryRepositoryInterface,
} from './domain/machine-category.repo.interface';
import { Order, PageOptionsDto } from '@/common/pagination/page-options.dto';
import { CreateMachineCategoryDto } from './dto/create-machine-category.dto';
import { UpdateMachineCategoryDto } from './dto/update-machine-category.dto';
import { CategoryInUseError } from './domain/errors/category-in-use.error';
import { RedisCacheService } from '@/common/redis/redis-cache.service';
import type { PaginatedResult } from '@/common/pagination/paginated-results';
import { MachineCategory } from './domain/machine-category.entity';
import { MACHINE_CATEGORY_CATALOG_CACHE_KEY } from './constants/machine-categories-cache.constants';
const CATALOG_TTL_SECONDS = 60 * 60;

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isCategoryPage(
  value: unknown,
): value is PaginatedResult<MachineCategory> {
  if (!isRecord(value)) return false;
  const page = value;
  return (
    Array.isArray(page.data) &&
    typeof page.total === 'number' &&
    page.page === 1 &&
    page.limit === 100 &&
    typeof page.totalPages === 'number' &&
    page.data.every(
      (category) =>
        isRecord(category) &&
        typeof category.id === 'string' &&
        typeof category.nameEn === 'string' &&
        typeof category.nameAr === 'string',
    )
  );
}

@Injectable()
export class MachineCategoriesService {
  constructor(
    @Inject(MACHINE_CATEGORY_REPOSITORY)
    private readonly categoryRepository: MachineCategoryRepositoryInterface,
    private readonly cache: RedisCacheService,
  ) {}

  async findAll(options: PageOptionsDto, searchQuery?: string) {
    if (
      options.page === 1 &&
      options.limit === 100 &&
      (options.order === undefined || options.order === Order.DESC) &&
      !options.sortBy &&
      !searchQuery?.trim()
    ) {
      return this.cache.getOrSet(
        MACHINE_CATEGORY_CATALOG_CACHE_KEY,
        CATALOG_TTL_SECONDS,
        () => this.categoryRepository.findAll(options, searchQuery),
        isCategoryPage,
      );
    }
    return this.categoryRepository.findAll(options, searchQuery);
  }

  async findById(id: string) {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw new NotFoundException(`Machine category with ID ${id} not found`);
    }
    return category;
  }

  async create(dto: CreateMachineCategoryDto) {
    const category = await this.categoryRepository.create(dto);
    await this.cache.delete(MACHINE_CATEGORY_CATALOG_CACHE_KEY);
    return category;
  }

  async update(id: string, dto: UpdateMachineCategoryDto): Promise<void> {
    const updated = await this.categoryRepository.update(id, dto);
    if (!updated) {
      throw new NotFoundException(`Machine category with ID ${id} not found`);
    }
    await this.cache.delete(MACHINE_CATEGORY_CATALOG_CACHE_KEY);
  }

  async delete(id: string): Promise<void> {
    try {
      const deleted = await this.categoryRepository.delete(id);

      if (!deleted) {
        throw new NotFoundException(`Category with ID ${id} not found`);
      }
      await this.cache.delete(MACHINE_CATEGORY_CATALOG_CACHE_KEY);
    } catch (error) {
      if (error instanceof CategoryInUseError) {
        throw new ConflictException(
          'Cannot delete this category because it is associated with existing machines or jobs.',
        );
      }

      throw error;
    }
  }
}
