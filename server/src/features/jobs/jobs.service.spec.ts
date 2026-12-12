/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
jest.mock('@nestjs/schedule', () => ({
  Cron: () => () => {},
}));

import { Test, TestingModule } from '@nestjs/testing';
import { JobsService } from './jobs.service';
import { ApplicationsService } from '../applications/applications.service';
import { SubscriptionLimitsService } from '../billing/subscription-limits/subscription-limits.service';
import { DataSource } from 'typeorm';
import { JobStatus } from './domain/job-status.enum';
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { ExperienceLevel } from './domain/exp-level.enum';
import { JOB_REPOSITORY } from './domain/job.repo.interface';
import { RedisCacheService } from '@/common/redis/redis-cache.service';
import { FindJobsQueryDto } from './dto/find-jobs-query.dto';
import {
  LANDING_JOBS_CACHE_KEY,
  LANDING_JOBS_CACHE_TTL_SECONDS,
} from './constants/jobs-cache.constants';

describe('JobsService', () => {
  let service: JobsService;
  let jobRepoMock: any;
  let applicationsServiceMock: any;
  let subscriptionLimitsServiceMock: any;
  let dataSourceMock: any;
  const cacheMock = {
    getOrSet: jest.fn((_key, _ttl, loader) => loader()),
    delete: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    jobRepoMock = {
      create: jest
        .fn()
        .mockImplementation((params) =>
          Promise.resolve({ id: 'job-1', ...params }),
        ),
      findById: jest.fn(),
      findByCompanyId: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      updateReturning: jest.fn(),
      delete: jest.fn(),
      closeExcessActiveJobs: jest.fn().mockResolvedValue(2),
      closeExpiredJobs: jest.fn().mockResolvedValue(1),
      countPublishedActiveByCompanyId: jest.fn().mockResolvedValue(1),
    };

    applicationsServiceMock = {
      getCountsForJobs: jest.fn().mockResolvedValue(new Map()),
    };

    subscriptionLimitsServiceMock = {
      lockCompany: jest.fn().mockResolvedValue(undefined),
      checkActiveJobLimit: jest.fn().mockResolvedValue(undefined),
      checkJobPostingLimit: jest.fn().mockResolvedValue(undefined),
      recordJobPostingUsage: jest.fn().mockResolvedValue(undefined),
    };

    dataSourceMock = {
      transaction: jest.fn().mockImplementation((cb) => cb({})),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobsService,
        {
          provide: JOB_REPOSITORY,
          useValue: jobRepoMock,
        },
        {
          provide: ApplicationsService,
          useValue: applicationsServiceMock,
        },
        {
          provide: SubscriptionLimitsService,
          useValue: subscriptionLimitsServiceMock,
        },
        {
          provide: DataSource,
          useValue: dataSourceMock,
        },
        { provide: RedisCacheService, useValue: cacheMock },
      ],
    }).compile();

    service = module.get<JobsService>(JobsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('landing page recent jobs cache', () => {
    it('caches the unfiltered first page of nine recent published jobs for five minutes', async () => {
      const result = {
        data: [{ id: 'job-1' }],
        total: 1,
        page: 1,
        limit: 9,
        totalPages: 1,
      };
      jobRepoMock.findAll.mockResolvedValue(result);
      const query = Object.assign(new FindJobsQueryDto(), { limit: 9 });

      await expect(service.findAllPublishedJobs(query)).resolves.toBe(result);

      expect(cacheMock.getOrSet).toHaveBeenCalledWith(
        LANDING_JOBS_CACHE_KEY,
        LANDING_JOBS_CACHE_TTL_SECONDS,
        expect.any(Function),
        expect.any(Function),
      );
    });

    it('leaves filtered job-list requests uncached', async () => {
      const query = Object.assign(new FindJobsQueryDto(), {
        limit: 9,
        country: 'Egypt',
      });
      jobRepoMock.findAll.mockResolvedValue({
        data: [],
        total: 0,
        page: 1,
        limit: 9,
        totalPages: 0,
      });

      await service.findAllPublishedJobs(query);

      expect(cacheMock.getOrSet).not.toHaveBeenCalled();
      expect(jobRepoMock.findAll).toHaveBeenCalledTimes(1);
    });

    it('invalidates the landing cache when a platform admin publishes a job', async () => {
      jobRepoMock.updateReturning.mockResolvedValue({
        id: 'job-1',
        status: JobStatus.PUBLISHED,
      });

      await service.adminUpdateJobStatus('job-1', JobStatus.PUBLISHED);

      expect(cacheMock.delete).toHaveBeenCalledWith(LANDING_JOBS_CACHE_KEY);
    });
  });

  describe('getMatchingCriteria', () => {
    const job = {
      id: 'job-1',
      companyId: 'company-1',
      machineCategoryId: 'category-1',
      machineId: 'machine-1',
      experienceLevel: ExperienceLevel.SENIOR,
      country: 'Egypt',
      city: 'Cairo',
    };

    it('returns the job criteria to its owning company', async () => {
      jobRepoMock.findById.mockResolvedValue(job);

      await expect(
        service.getMatchingCriteria('job-1', 'company-1'),
      ).resolves.toEqual({
        machineCategoryId: 'category-1',
        machineId: 'machine-1',
        experienceLevel: ExperienceLevel.SENIOR,
        country: 'Egypt',
        city: 'Cairo',
      });
    });

    it('throws NotFoundException when the job does not exist', async () => {
      jobRepoMock.findById.mockResolvedValue(null);

      await expect(
        service.getMatchingCriteria('job-1', 'company-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException when another company requests criteria', async () => {
      jobRepoMock.findById.mockResolvedValue(job);

      await expect(
        service.getMatchingCriteria('job-1', 'company-2'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('public job availability', () => {
    it('returns only a published job whose expiration is in the future', async () => {
      const job = {
        id: 'job-1',
        status: JobStatus.PUBLISHED,
        expiresAt: new Date('2027-01-02T00:00:00Z'),
      };
      jobRepoMock.findById.mockResolvedValue(job);

      await expect(
        service.getPublicJobById('job-1', new Date('2027-01-01T00:00:00Z')),
      ).resolves.toBe(job);
    });

    it.each([
      { status: JobStatus.CLOSED, expiresAt: new Date('2027-01-02T00:00:00Z') },
      {
        status: JobStatus.PUBLISHED,
        expiresAt: new Date('2026-12-31T00:00:00Z'),
      },
      { status: JobStatus.DRAFT, expiresAt: null },
    ])('hides unavailable jobs from public detail', async (job) => {
      jobRepoMock.findById.mockResolvedValue({ id: 'job-1', ...job });
      await expect(
        service.getPublicJobById('job-1', new Date('2027-01-01T00:00:00Z')),
      ).rejects.toThrow(NotFoundException);
    });

    it('keeps the unrestricted service lookup available to authorized callers', async () => {
      const closedJob = { id: 'job-1', status: JobStatus.CLOSED };
      jobRepoMock.findById.mockResolvedValue(closedJob);
      await expect(service.getJobById('job-1')).resolves.toBe(closedJob);
    });
  });

  describe('createJob (Option A: strictly creates DRAFT)', () => {
    it('should always create job with DRAFT status and null timestamps even if status is passed', async () => {
      const result = await service.createJob({
        companyId: 'company-1',
        authorId: 'user-1',
        title: 'Technician',
        description: 'Details',
        machineCategoryId: 'cat-1',
        machineId: 'mach-1',
        country: 'Egypt',
        city: 'Cairo',
        experienceLevel: ExperienceLevel.SENIOR,
        status: JobStatus.PUBLISHED, // Attempt to create as published
      });

      expect(jobRepoMock.create).toHaveBeenCalledWith(
        expect.objectContaining({
          status: JobStatus.DRAFT,
          publishedAt: null,
          expiresAt: null,
        }),
      );
      expect(result.status).toBe(JobStatus.DRAFT);
    });

    it('normalizes numeric salary bounds and currency for persistence', async () => {
      await service.createJob({
        companyId: 'company-1',
        authorId: 'user-1',
        title: 'Technician',
        description: 'Details',
        machineCategoryId: 'cat-1',
        machineId: 'mach-1',
        country: 'Egypt',
        city: 'Cairo',
        experienceLevel: ExperienceLevel.SENIOR,
        minimumSalary: 18000,
        maximumSalary: 25000,
        currency: 'EGP',
      });

      expect(jobRepoMock.create).toHaveBeenCalledWith(
        expect.objectContaining({
          salaryRange: '18000- 25000',
          salaryCurrency: 'EGP',
        }),
      );
    });

    it('rejects salary amounts unless both bounds are supplied and ordered', async () => {
      await expect(
        service.createJob({
          companyId: 'company-1',
          authorId: 'user-1',
          title: 'Technician',
          description: 'Details',
          machineCategoryId: 'cat-1',
          machineId: 'mach-1',
          country: 'Egypt',
          city: 'Cairo',
          experienceLevel: ExperienceLevel.SENIOR,
          minimumSalary: 25000,
          maximumSalary: 18000,
        }),
      ).rejects.toThrow(BadRequestException);

      expect(jobRepoMock.create).not.toHaveBeenCalled();
    });
  });

  describe('updateJob (content only)', () => {
    it('should update content fields', async () => {
      jobRepoMock.updateReturning.mockResolvedValue({
        id: 'job-1',
        title: 'Updated Title',
      });

      const result = await service.updateJob('job-1', 'company-1', {
        title: 'Updated Title',
      });

      expect(jobRepoMock.updateReturning).toHaveBeenCalledWith(
        'job-1',
        { title: 'Updated Title' },
        'company-1',
      );
      expect(subscriptionLimitsServiceMock.lockCompany).not.toHaveBeenCalled();
      expect(result.title).toBe('Updated Title');
    });

    it('should throw NotFoundException if job not found or wrong company', async () => {
      jobRepoMock.updateReturning.mockResolvedValue(null);

      await expect(
        service.updateJob('job-1', 'company-1', { title: 'New' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('normalizes salary updates and preserves omitted salary fields', async () => {
      jobRepoMock.updateReturning.mockResolvedValue({ id: 'job-1' });

      await service.updateJob('job-1', 'company-1', {
        minimumSalary: 18000,
        maximumSalary: 25000,
        currency: 'EGP',
      });

      expect(jobRepoMock.updateReturning).toHaveBeenCalledWith(
        'job-1',
        {
          salaryRange: '18000- 25000',
          salaryCurrency: 'EGP',
        },
        'company-1',
      );
    });

    it('rejects a partial salary range update', async () => {
      await expect(
        service.updateJob('job-1', 'company-1', { minimumSalary: 18000 }),
      ).rejects.toThrow(BadRequestException);

      expect(jobRepoMock.updateReturning).not.toHaveBeenCalled();
    });
  });

  describe('updateJobStatus (lifecycle transitions)', () => {
    it('should throw ForbiddenException if company attempts to set status to CLOSED', async () => {
      await expect(
        service.updateJobStatus('job-1', 'company-1', JobStatus.CLOSED),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should lock company, check limits, set timestamps, and record usage when publishing', async () => {
      jobRepoMock.findById.mockResolvedValue({
        id: 'job-1',
        companyId: 'company-1',
        status: JobStatus.DRAFT,
      });
      jobRepoMock.updateReturning.mockResolvedValue({
        id: 'job-1',
        status: JobStatus.PUBLISHED,
      });

      const result = await service.updateJobStatus(
        'job-1',
        'company-1',
        JobStatus.PUBLISHED,
      );

      expect(subscriptionLimitsServiceMock.lockCompany).toHaveBeenCalledWith(
        'company-1',
        expect.anything(),
      );
      expect(
        subscriptionLimitsServiceMock.checkActiveJobLimit,
      ).toHaveBeenCalledWith('company-1', expect.anything());
      expect(
        subscriptionLimitsServiceMock.checkJobPostingLimit,
      ).toHaveBeenCalledWith('company-1', expect.anything());
      expect(jobRepoMock.updateReturning).toHaveBeenCalledWith(
        'job-1',
        expect.objectContaining({
          status: JobStatus.PUBLISHED,
          publishedAt: expect.any(Date),
          expiresAt: expect.any(Date),
        }),
        'company-1',
        expect.anything(),
      );
      expect(
        subscriptionLimitsServiceMock.recordJobPostingUsage,
      ).toHaveBeenCalledWith('company-1', 'job-1', expect.anything());
      expect(cacheMock.delete).toHaveBeenCalledWith(LANDING_JOBS_CACHE_KEY);
      expect(result.status).toBe(JobStatus.PUBLISHED);
    });

    it('should update to DRAFT without consuming credits or locking company', async () => {
      jobRepoMock.findById.mockResolvedValue({
        id: 'job-1',
        companyId: 'company-1',
        status: JobStatus.PUBLISHED,
      });
      jobRepoMock.updateReturning.mockResolvedValue({
        id: 'job-1',
        status: JobStatus.DRAFT,
      });

      const result = await service.updateJobStatus(
        'job-1',
        'company-1',
        JobStatus.DRAFT,
      );

      expect(subscriptionLimitsServiceMock.lockCompany).not.toHaveBeenCalled();
      expect(
        subscriptionLimitsServiceMock.recordJobPostingUsage,
      ).not.toHaveBeenCalled();
      expect(jobRepoMock.updateReturning).toHaveBeenCalledWith(
        'job-1',
        { status: JobStatus.DRAFT },
        'company-1',
        expect.anything(),
      );
      expect(result.status).toBe(JobStatus.DRAFT);
    });

    it('should return existing job immediately if already in target status', async () => {
      jobRepoMock.findById.mockResolvedValue({
        id: 'job-1',
        companyId: 'company-1',
        status: JobStatus.PUBLISHED,
      });

      const result = await service.updateJobStatus(
        'job-1',
        'company-1',
        JobStatus.PUBLISHED,
      );

      expect(jobRepoMock.updateReturning).not.toHaveBeenCalled();
      expect(result.status).toBe(JobStatus.PUBLISHED);
    });
  });
});
