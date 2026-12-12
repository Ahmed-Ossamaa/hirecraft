import {
  Injectable,
  Inject,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  Logger,
  forwardRef,
} from '@nestjs/common';
import {
  type IJobRepository,
  JOB_REPOSITORY,
  CreateJobParams,
  FindJobsFilters,
} from './domain/job.repo.interface';
import { Job } from './domain/job.entity';
import { Order, PageOptionsDto } from '@/common/pagination/page-options.dto';
import { PaginatedResult } from '@/common/pagination/paginated-results';
import { RedisCacheService } from '@/common/redis/redis-cache.service';
import { JobStatus } from './domain/job-status.enum';
import { FindJobsQueryDto } from './dto/find-jobs-query.dto';
import { DataSource, EntityManager } from 'typeorm';
import { SubscriptionLimitsService } from '../billing/subscription-limits/subscription-limits.service';
import { ApplicationsService } from '../applications/applications.service';
import { JobWithStatsDto } from './dto/job-with-stats.dto';
import { CreateJobInput, UpdateJobInput } from './types/job-mutation.types';
import type { JobMatchingCriteriaDto } from './dto/job-matching.dto';
import {
  LANDING_JOBS_CACHE_KEY,
  LANDING_JOBS_CACHE_TTL_SECONDS,
} from './constants/jobs-cache.constants';

function isPaginatedJobResult(value: unknown): value is PaginatedResult<Job> {
  if (!value || typeof value !== 'object') return false;
  const result = value as Partial<PaginatedResult<Job>>;
  return (
    Array.isArray(result.data) &&
    result.data.every(
      (job) => !!job && typeof job === 'object' && typeof job.id === 'string',
    ) &&
    typeof result.total === 'number' &&
    typeof result.page === 'number' &&
    typeof result.limit === 'number' &&
    typeof result.totalPages === 'number'
  );
}

@Injectable()
export class JobsService {
  private readonly logger = new Logger(JobsService.name);

  constructor(
    @Inject(JOB_REPOSITORY)
    private readonly jobRepository: IJobRepository,
    private readonly subscriptionLimitsService: SubscriptionLimitsService,
    private readonly dataSource: DataSource,
    @Inject(forwardRef(() => ApplicationsService))
    private readonly applicationsService: ApplicationsService,
    private readonly cache: RedisCacheService,
  ) {}

  private async attachStats(
    result: PaginatedResult<Job>,
  ): Promise<PaginatedResult<JobWithStatsDto>> {
    if (result.data.length === 0) {
      return result as unknown as PaginatedResult<JobWithStatsDto>;
    }

    const jobIds = result.data.map((job) => job.id);
    const counts = await this.applicationsService.getCountsForJobs(jobIds);

    const dataWithStats = result.data.map((job) => {
      const dto = new JobWithStatsDto();
      Object.assign(dto, job);
      dto.applicationCount = counts.get(job.id) || 0;
      return dto;
    });

    return { ...result, data: dataWithStats };
  }

  private invalidateLandingJobsCache(): Promise<void> {
    return this.cache.delete(LANDING_JOBS_CACHE_KEY);
  }

  async createJob(params: CreateJobInput): Promise<Job> {
    const { minimumSalary, maximumSalary, currency, ...jobFields } = params;
    const jobParams: CreateJobParams = {
      ...jobFields,
      ...this.toSalaryFields(minimumSalary, maximumSalary, currency),
      status: JobStatus.DRAFT,
      publishedAt: null,
      expiresAt: null,
    };
    return this.jobRepository.create(jobParams);
  }

  async closeExcessActiveJobs(
    companyId: string,
    keepCount: number,
    tx: EntityManager,
  ): Promise<number> {
    return this.jobRepository.closeExcessActiveJobs(companyId, keepCount, tx);
  }

  async closeExpiredJobs(
    now: Date = new Date(),
    tx?: EntityManager,
  ): Promise<number> {
    return this.jobRepository.closeExpiredJobs(now, tx);
  }

  async findAllJobs(
    options: PageOptionsDto,
    filters?: FindJobsFilters,
  ): Promise<PaginatedResult<JobWithStatsDto>> {
    const result = await this.jobRepository.findAll(options, filters);
    return this.attachStats(result);
  }

  async findAllPublishedJobs(
    query: FindJobsQueryDto,
  ): Promise<PaginatedResult<Job>> {
    const loadJobs = () =>
      this.jobRepository.findAll(query, {
        search: query.search,
        status: JobStatus.PUBLISHED,
        companyId: query.companyId,
        experienceLevel: query.experienceLevel,
        yearsOfExperience: query.yearsOfExperience,
        jobType: query.jobType,
        country: query.country!,
        city: query.city!,
      });

    const isLandingRequest =
      query.limit === 9 &&
      (query.page === undefined || query.page === 1) &&
      (query.order === undefined || query.order === Order.DESC) &&
      !query.sortBy &&
      !query.search &&
      !query.status &&
      !query.companyId &&
      !query.experienceLevel &&
      query.yearsOfExperience === undefined &&
      !query.jobType &&
      !query.country &&
      !query.city;

    if (!isLandingRequest) return loadJobs();

    return this.cache.getOrSet(
      LANDING_JOBS_CACHE_KEY,
      LANDING_JOBS_CACHE_TTL_SECONDS,
      loadJobs,
      isPaginatedJobResult,
    );
  }

  async getJobById(id: string): Promise<Job> {
    const job = await this.jobRepository.findById(id);
    if (!job) {
      throw new NotFoundException(`Job with ID ${id} not found`);
    }
    return job;
  }

  async getPublicJobById(id: string, now: Date = new Date()): Promise<Job> {
    const job = await this.jobRepository.findById(id);
    if (
      !job ||
      job.status !== JobStatus.PUBLISHED ||
      !job.expiresAt ||
      job.expiresAt <= now
    ) {
      throw new NotFoundException(`Job with ID ${id} not found`);
    }
    return job;
  }

  async assertJobAcceptsApplications(
    id: string,
    now: Date = new Date(),
  ): Promise<void> {
    const job = await this.jobRepository.findById(id);
    if (
      !job ||
      job.status !== JobStatus.PUBLISHED ||
      !job.expiresAt ||
      job.expiresAt <= now
    ) {
      throw new NotFoundException(`Job with ID ${id} is not available`);
    }
  }

  async getJobsByCompany(
    companyId: string,
    query: FindJobsQueryDto,
  ): Promise<PaginatedResult<JobWithStatsDto>> {
    const result = await this.jobRepository.findAll(query, {
      companyId: companyId,
      search: query.search,
      status: query.status,
      experienceLevel: query.experienceLevel,
      yearsOfExperience: query.yearsOfExperience,
      jobType: query.jobType,
      country: query.country,
      city: query.city,
    });
    return this.attachStats(result);
  }

  async updateJob(
    id: string,
    companyId: string,
    params: UpdateJobInput,
  ): Promise<Job> {
    const { minimumSalary, maximumSalary, currency, ...contentParams } = params;

    const updated = await this.jobRepository.updateReturning(
      id,
      {
        ...contentParams,
        ...this.toSalaryFields(minimumSalary, maximumSalary, currency),
      },
      companyId,
    );

    if (!updated) {
      throw new NotFoundException(
        `Job with ID ${id} not found or you don't have permission`,
      );
    }

    return updated;
  }

  async updateJobStatus(
    id: string,
    companyId: string,
    status: JobStatus,
  ): Promise<Job> {
    if (status === JobStatus.CLOSED) {
      throw new ForbiddenException(
        'Companies cannot manually close jobs. Please move the job to DRAFT instead.',
      );
    }

    let newlyPublished = false;
    const updatedJob = await this.dataSource.transaction(async (tx) => {
      const currentJob = await this.jobRepository.findById(id, tx);
      if (!currentJob || currentJob.companyId !== companyId) {
        throw new NotFoundException(
          `Job with ID ${id} not found or you don't have permission`,
        );
      }

      if (currentJob.status === status) {
        return currentJob;
      }

      const isPublishing = status === JobStatus.PUBLISHED;
      newlyPublished = isPublishing;
      const statusParams: Partial<CreateJobParams> = { status };

      if (isPublishing) {
        await this.subscriptionLimitsService.lockCompany(companyId, tx);
        await this.subscriptionLimitsService.checkActiveJobLimit(companyId, tx);
        await this.subscriptionLimitsService.checkJobPostingLimit(
          companyId,
          tx,
        );

        statusParams.publishedAt = new Date();
        statusParams.expiresAt = new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000,
        );
      }

      const updated = await this.jobRepository.updateReturning(
        id,
        statusParams,
        companyId,
        tx,
      );

      if (!updated) {
        throw new NotFoundException(
          `Job with ID ${id} not found or you don't have permission`,
        );
      }

      if (isPublishing) {
        await this.subscriptionLimitsService.recordJobPostingUsage(
          companyId,
          id,
          tx,
        );
      }

      return updated;
    });

    if (newlyPublished) await this.invalidateLandingJobsCache();
    return updatedJob;
  }

  async adminUpdateJobStatus(id: string, status: JobStatus): Promise<Job> {
    const params: Partial<CreateJobParams> = { status };
    if (status === JobStatus.PUBLISHED) {
      params.publishedAt = new Date();
      params.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    }

    const updated = await this.jobRepository.updateReturning(id, params);
    if (!updated) {
      throw new NotFoundException(`Job with ID ${id} not found`);
    }
    if (status === JobStatus.PUBLISHED) await this.invalidateLandingJobsCache();
    return updated;
  }

  async deleteJob(id: string, companyId: string): Promise<void> {
    const isOwner = await this.jobRepository.exists(id, companyId);
    if (!isOwner) {
      throw new ForbiddenException(
        'You do not have permission to delete this job',
      );
    }
    const success = await this.jobRepository.delete(id);
    if (!success) {
      throw new NotFoundException(`Job with ID ${id} not found`);
    }
  }

  async adminDeleteJob(id: string): Promise<void> {
    const exists = await this.jobRepository.exists(id);
    if (!exists) throw new NotFoundException(`Job with ID ${id} not found`);
    const success = await this.jobRepository.delete(id);
    if (!success) {
      throw new NotFoundException(`Job with ID ${id} not found`);
    }
  }

  async checkJobOwnership(id: string, companyId: string): Promise<boolean> {
    return this.jobRepository.exists(id, companyId);
  }

  async countPublishedActiveByCompanyId(
    companyId: string,
    tx?: EntityManager,
  ): Promise<number> {
    return await this.jobRepository.countPublishedActiveByCompanyId(
      companyId,
      tx,
    );
  }

  async countJobsByCompanyIds(
    companyIds: string[],
    jobStatus?: JobStatus,
    tx?: EntityManager,
  ): Promise<Map<string, number>> {
    return await this.jobRepository.countJobsByCompanyIds(
      companyIds,
      jobStatus,
      tx,
    );
  }

  private toSalaryFields(
    minimumSalary?: number,
    maximumSalary?: number,
    currency?: string,
  ): Pick<CreateJobParams, 'salaryRange' | 'salaryCurrency'> {
    let salaryRange: string | undefined;

    if ((minimumSalary === undefined) !== (maximumSalary === undefined)) {
      throw new BadRequestException(
        'minimumSalary and maximumSalary must be provided together',
      );
    }

    if (minimumSalary !== undefined && maximumSalary !== undefined) {
      if (
        !Number.isFinite(minimumSalary) ||
        !Number.isFinite(maximumSalary) ||
        minimumSalary < 0
      ) {
        throw new BadRequestException('Salary amounts must be non-negative');
      }
      if (maximumSalary < minimumSalary) {
        throw new BadRequestException(
          'maximumSalary must not be less than minimumSalary',
        );
      }

      salaryRange = `${minimumSalary}- ${maximumSalary}`;
    }

    return {
      ...(salaryRange !== undefined ? { salaryRange } : {}),
      ...(currency !== undefined ? { salaryCurrency: currency } : {}),
    };
  }

  async getMatchingCriteria(
    jobId: string,
    companyId: string,
  ): Promise<JobMatchingCriteriaDto> {
    const job = await this.jobRepository.findById(jobId);

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    if (job.companyId !== companyId) {
      throw new ForbiddenException('You cannot access this job');
    }

    return {
      machineCategoryId: job.machineCategoryId,
      machineId: job.machineId,
      experienceLevel: job.experienceLevel,
      country: job.country,
      city: job.city,
    };
  }
}
