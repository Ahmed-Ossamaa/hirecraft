import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MaintenanceStateOrmEntity } from '../infrastructure/maintenance-state.orm-entity';

const RECONCILIATION_STATE_KEY = 'paid-subscription-reconciliation';

@Injectable()
export class MaintenanceStateService {
  constructor(
    @InjectRepository(MaintenanceStateOrmEntity)
    private readonly repository: Repository<MaintenanceStateOrmEntity>,
  ) {}

  async getLastSuccessfulReconciliation(): Promise<Date | null> {
    const state = await this.repository.findOne({
      where: { key: RECONCILIATION_STATE_KEY },
    });
    return state?.lastSuccessfulScheduledAt ?? null;
  }

  async recordSuccessfulReconciliation(occurrenceUtc: Date): Promise<void> {
    const existing = await this.repository.findOne({
      where: { key: RECONCILIATION_STATE_KEY },
    });
    const state =
      existing ?? this.repository.create({ key: RECONCILIATION_STATE_KEY });
    state.lastSuccessfulScheduledAt = occurrenceUtc;
    await this.repository.save(state);
  }
}
