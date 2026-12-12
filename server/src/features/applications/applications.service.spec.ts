import { Test, TestingModule } from '@nestjs/testing';
import { ApplicationsService } from './applications.service';
import { JOB_APPLICATION_REPOSITORY } from './domain/job-application.repo.interface';
import { WorkerProfilesService } from '../worker-profiles/worker-profiles.service';
import { JobsService } from '../jobs/jobs.service';
import { NotFoundException } from '@nestjs/common';

describe('ApplicationsService', () => {
  let service: ApplicationsService;
  const applicationRepo = {
    create: jest.fn(),
    exists: jest.fn().mockResolvedValue(false),
  };
  const workerProfilesService = {
    getProfileId: jest.fn().mockResolvedValue('profile-1'),
  };
  const jobsService = {
    assertJobAcceptsApplications: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApplicationsService,
        { provide: JOB_APPLICATION_REPOSITORY, useValue: applicationRepo },
        { provide: WorkerProfilesService, useValue: workerProfilesService },
        { provide: JobsService, useValue: jobsService },
      ],
    }).compile();

    service = module.get<ApplicationsService>(ApplicationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('rejects applications for unavailable jobs before creating an application', async () => {
    jobsService.assertJobAcceptsApplications.mockRejectedValueOnce(
      new NotFoundException(),
    );
    await expect(
      service.applyToJob('user-1', { jobId: 'job-1', coverLetter: 'Hello' }),
    ).rejects.toThrow(NotFoundException);
    expect(applicationRepo.create).not.toHaveBeenCalled();
  });
});
