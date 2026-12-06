import { Test, TestingModule } from '@nestjs/testing';
import { ApplicationsService } from './applications.service';
import { JOB_APPLICATION_REPOSITORY } from './domain/job-application.repo.interface';
import { WorkerProfilesService } from '../worker-profiles/worker-profiles.service';
import { JobsService } from '../jobs/jobs.service';

describe('ApplicationsService', () => {
  let service: ApplicationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApplicationsService,
        { provide: JOB_APPLICATION_REPOSITORY, useValue: {} },
        { provide: WorkerProfilesService, useValue: {} },
        { provide: JobsService, useValue: {} },
      ],
    }).compile();

    service = module.get<ApplicationsService>(ApplicationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
