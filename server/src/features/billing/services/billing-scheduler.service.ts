import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  Inject,
} from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { DataSource } from 'typeorm';
import { SubscriptionsService } from './subscriptions.service';
import { SubscriptionReconciliationService } from './subscription-reconciliation.service';
import { MaintenanceStateService } from './maintenance-state.service';
import {
  type IJobRepository,
  JOB_REPOSITORY,
} from '@/features/jobs/domain/job.repo.interface';
import { latestCairoMaintenanceOccurrence } from './scheduled-occurrence';

@Injectable()
export class BillingSchedulerService implements OnApplicationBootstrap {
  private readonly logger = new Logger(BillingSchedulerService.name);
  private providerReconciliationRunning = false;
  private dailySweepPromise?: Promise<{
    closedJobs: number;
    reconciledSubscriptions: number;
  }>;

  constructor(
    private readonly subscriptionsService: SubscriptionsService,
    private readonly reconciliationService: SubscriptionReconciliationService,
    private readonly maintenanceState: MaintenanceStateService,
    @Inject(JOB_REPOSITORY)
    private readonly jobRepository: IJobRepository,
    private readonly dataSource: DataSource,
  ) {}

  onApplicationBootstrap(): void {
    void this.runDailySweep().catch((error) => {
      this.logger.error('Startup expiration catch-up failed', error);
    });
    void this.runProviderReconciliationIfDue(new Date()).catch((error) => {
      this.logger.error(
        'Startup provider reconciliation catch-up failed',
        error,
      );
    });
  }

  @Cron('0 3 * * *', { timeZone: 'Africa/Cairo' })
  async handleDailyMaintenanceSweep(): Promise<void> {
    this.logger.log('Executing daily 03:00 Cairo expiration sweep');
    await this.runDailySweep();
  }

  @Cron('0 3 * * *', { timeZone: 'Africa/Cairo' })
  async handleDailyProviderReconciliation(): Promise<void> {
    await this.runProviderReconciliationIfDue(new Date());
  }

  async runProviderReconciliationIfDue(now: Date): Promise<void> {
    if (this.providerReconciliationRunning) return;
    this.providerReconciliationRunning = true;
    try {
      const occurrence = latestCairoMaintenanceOccurrence(now);
      const lastSuccessful =
        await this.maintenanceState.getLastSuccessfulReconciliation();
      if (lastSuccessful && lastSuccessful >= occurrence) return;

      this.logger.log(
        `Reconciling paid subscriptions for scheduled occurrence ${occurrence.toISOString()}`,
      );
      const result =
        await this.subscriptionsService.reconcileProviderSubscriptions();
      if (!result.complete) {
        this.logger.warn(
          `Provider reconciliation incomplete: checked=${result.checkedCount}, failed=${result.failedCount}; scheduled occurrence remains due`,
        );
        return;
      }
      await this.maintenanceState.recordSuccessfulReconciliation(occurrence);
    } finally {
      this.providerReconciliationRunning = false;
    }
  }

  async runDailySweep(now: Date = new Date()): Promise<{
    closedJobs: number;
    reconciledSubscriptions: number;
  }> {
    if (this.dailySweepPromise) return this.dailySweepPromise;
    const run = this.performDailySweep(now);
    this.dailySweepPromise = run;
    try {
      return await run;
    } finally {
      if (this.dailySweepPromise === run) this.dailySweepPromise = undefined;
    }
  }

  private async performDailySweep(now: Date): Promise<{
    closedJobs: number;
    reconciledSubscriptions: number;
  }> {
    let closedJobs = 0;
    try {
      closedJobs = await this.jobRepository.closeExpiredJobs(now);
      this.logger.log(
        `Job expiration sweep closed ${closedJobs} jobs at ${now.toISOString()}`,
      );
    } catch (error) {
      this.logger.error('Failed to expire jobs during sweep', error);
    }

    let reconciledSubscriptions = 0;
    try {
      const expiredSubs =
        await this.subscriptionsService.findExpiredActiveSubscriptions(now);
      for (const sub of expiredSubs) {
        try {
          await this.dataSource.transaction(async (tx) => {
            await this.subscriptionsService.markSubscriptionExpired(sub, tx);
            await this.reconciliationService.reconcileCompanyResources(
              sub.companyId,
              tx,
            );
          });
          reconciledSubscriptions++;
        } catch (subErr) {
          this.logger.error(
            `Failed to expire local subscription ${sub.id} for company ${sub.companyId}`,
            subErr,
          );
        }
      }
    } catch (error) {
      this.logger.error('Failed to sweep local expired subscriptions', error);
    }

    this.logger.log(
      `Daily expiration sweep complete: closedJobs=${closedJobs}, reconciledSubscriptions=${reconciledSubscriptions}`,
    );
    return { closedJobs, reconciledSubscriptions };
  }
}
