/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
jest.mock('@nestjs/schedule', () => ({
  Cron: () => () => {},
  ScheduleModule: {
    forRoot: () => ({ module: class ScheduleModuleMock {} }),
  },
}));

import { Test, TestingModule } from '@nestjs/testing';
import { BillingSchedulerService } from './billing-scheduler.service';
import { SubscriptionsService } from './subscriptions.service';
import { SubscriptionReconciliationService } from './subscription-reconciliation.service';
import { DataSource } from 'typeorm';
import { SubscriptionStatus } from '../domain/subscription-status.enum';
import { Subscription } from '../domain/subscription.entity';
import { JOB_REPOSITORY } from '@/features/jobs/domain/job.repo.interface';
import { MaintenanceStateService } from './maintenance-state.service';

describe('BillingSchedulerService', () => {
  let service: BillingSchedulerService;
  const maintenanceStateMock = {
    getLastSuccessfulReconciliation: jest.fn().mockResolvedValue(null),
    recordSuccessfulReconciliation: jest.fn().mockResolvedValue(undefined),
  };
  let subscriptionsServiceMock: {
    findExpiredActiveSubscriptions: jest.Mock;
    markSubscriptionExpired: jest.Mock;
    reconcileProviderSubscriptions: jest.Mock;
  };
  let reconciliationServiceMock: {
    reconcileCompanyResources: jest.Mock;
  };
  let jobRepoMock: {
    closeExpiredJobs: jest.Mock;
  };
  let dataSourceMock: {
    transaction: jest.Mock;
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    maintenanceStateMock.getLastSuccessfulReconciliation.mockResolvedValue(
      null,
    );
    subscriptionsServiceMock = {
      findExpiredActiveSubscriptions: jest.fn().mockResolvedValue([]),
      markSubscriptionExpired: jest.fn().mockResolvedValue({}),
      reconcileProviderSubscriptions: jest.fn().mockResolvedValue({
        checkedCount: 0,
        reconciledCount: 0,
        failedCount: 0,
        complete: true,
      }),
    };

    reconciliationServiceMock = {
      reconcileCompanyResources: jest.fn().mockResolvedValue({
        closedJobs: 1,
        revokedPending: 0,
        deactivatedActive: 1,
      }),
    };

    jobRepoMock = {
      closeExpiredJobs: jest.fn().mockResolvedValue(3),
    };

    dataSourceMock = {
      transaction: jest.fn(async (cb) => {
        const fakeTx = {};
        return await cb(fakeTx);
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BillingSchedulerService,
        { provide: SubscriptionsService, useValue: subscriptionsServiceMock },
        { provide: MaintenanceStateService, useValue: maintenanceStateMock },
        {
          provide: SubscriptionReconciliationService,
          useValue: reconciliationServiceMock,
        },
        { provide: JOB_REPOSITORY, useValue: jobRepoMock },
        { provide: DataSource, useValue: dataSourceMock },
      ],
    }).compile();

    service = module.get<BillingSchedulerService>(BillingSchedulerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('starts expiration and provider-reconciliation catch-up on application startup', () => {
    const dailySweep = jest
      .spyOn(service, 'runDailySweep')
      .mockResolvedValue({ closedJobs: 0, reconciledSubscriptions: 0 });
    const providerReconciliation = jest
      .spyOn(service, 'runProviderReconciliationIfDue')
      .mockResolvedValue(undefined);

    service.onApplicationBootstrap();

    expect(dailySweep).toHaveBeenCalledTimes(1);
    expect(providerReconciliation).toHaveBeenCalledWith(expect.any(Date));
  });

  describe('runDailySweep', () => {
    it('sweeps expired subscriptions', async () => {
      const now = new Date('2026-10-22T00:00:00Z');
      const expiredSub1 = new Subscription();
      expiredSub1.id = 'sub-1';
      expiredSub1.companyId = 'company-1';
      expiredSub1.status = SubscriptionStatus.ACTIVE;
      expiredSub1.currentPeriodEnd = new Date('2026-10-21T23:59:59Z');

      const expiredSub2 = new Subscription();
      expiredSub2.id = 'sub-2';
      expiredSub2.companyId = 'company-2';
      expiredSub2.status = SubscriptionStatus.ACTIVE;
      expiredSub2.currentPeriodEnd = new Date('2026-10-21T12:00:00Z');

      subscriptionsServiceMock.findExpiredActiveSubscriptions.mockResolvedValue(
        [expiredSub1, expiredSub2],
      );

      const result = await service.runDailySweep(now);

      expect(
        subscriptionsServiceMock.findExpiredActiveSubscriptions,
      ).toHaveBeenCalledWith(now);

      expect(dataSourceMock.transaction).toHaveBeenCalledTimes(2);
      expect(
        subscriptionsServiceMock.markSubscriptionExpired,
      ).toHaveBeenCalledTimes(2);
      expect(
        reconciliationServiceMock.reconcileCompanyResources,
      ).toHaveBeenCalledWith('company-1', expect.anything());
      expect(
        reconciliationServiceMock.reconcileCompanyResources,
      ).toHaveBeenCalledWith('company-2', expect.anything());

      expect(result).toEqual({
        closedJobs: 3,
        reconciledSubscriptions: 2,
      });
    });

    it('continues reconciling remaining subscriptions if one subscription reconciliation fails', async () => {
      const now = new Date();
      const subFail = new Subscription();
      subFail.id = 'sub-fail';
      subFail.companyId = 'company-fail';

      const subSuccess = new Subscription();
      subSuccess.id = 'sub-success';
      subSuccess.companyId = 'company-success';

      subscriptionsServiceMock.findExpiredActiveSubscriptions.mockResolvedValue(
        [subFail, subSuccess],
      );

      reconciliationServiceMock.reconcileCompanyResources.mockImplementation(
        (companyId: string) => {
          if (companyId === 'company-fail') {
            throw new Error('Database deadlock on company-fail');
          }
          return Promise.resolve({
            closedJobs: 0,
            revokedPending: 0,
            deactivatedActive: 0,
          });
        },
      );

      const result = await service.runDailySweep(now);

      expect(result.reconciledSubscriptions).toBe(1);
    });

    it('shares an in-flight expiration sweep between bootstrap and cron triggers', async () => {
      let finishClose!: (count: number) => void;
      jobRepoMock.closeExpiredJobs.mockReturnValueOnce(
        new Promise<number>((resolve) => {
          finishClose = resolve;
        }),
      );
      const now = new Date('2026-12-11T00:00:00Z');
      const first = service.runDailySweep(now);
      const second = service.runDailySweep(now);
      expect(jobRepoMock.closeExpiredJobs).toHaveBeenCalledTimes(1);
      finishClose(1);
      await Promise.all([first, second]);
    });

    it('runs provider reconciliation for the latest due Cairo occurrence', async () => {
      await service.runProviderReconciliationIfDue(
        new Date('2026-12-11T02:00:00.000Z'),
      );
      expect(
        subscriptionsServiceMock.reconcileProviderSubscriptions,
      ).toHaveBeenCalled();
      expect(
        maintenanceStateMock.recordSuccessfulReconciliation,
      ).toHaveBeenCalledWith(new Date('2026-12-11T01:00:00.000Z'));
    });

    it('skips reconciliation when the latest occurrence succeeded', async () => {
      maintenanceStateMock.getLastSuccessfulReconciliation.mockResolvedValue(
        new Date('2026-12-11T01:00:00.000Z'),
      );
      await service.runProviderReconciliationIfDue(
        new Date('2026-12-11T02:00:00.000Z'),
      );
      expect(
        subscriptionsServiceMock.reconcileProviderSubscriptions,
      ).not.toHaveBeenCalled();
    });

    it('leaves the marker unchanged when the run is incomplete', async () => {
      subscriptionsServiceMock.reconcileProviderSubscriptions.mockResolvedValue(
        {
          checkedCount: 2,
          reconciledCount: 1,
          failedCount: 1,
          complete: false,
        },
      );
      await service.runProviderReconciliationIfDue(
        new Date('2026-12-11T02:00:00.000Z'),
      );
      expect(
        maintenanceStateMock.recordSuccessfulReconciliation,
      ).not.toHaveBeenCalled();
    });
  });
});
