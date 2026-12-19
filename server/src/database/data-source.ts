import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { DataSource } from 'typeorm';
import { CompanyOrmEntity } from '../features/companies/infrastructure/company.orm-entity';
import { CompanyMemberOrmEntity } from '../features/company-members/infrastructure/company-member.orm-entity';
import { JobApplicationOrmEntity } from '../features/applications/infrastructure/job-application.orm-entity';
import { JobPostingUsageOrmEntity } from '../features/billing/infrastructure/job-posting-usage.orm-entity';
import { MaintenanceStateOrmEntity } from '../features/billing/infrastructure/maintenance-state.orm-entity';
import { ProcessedWebhookOrmEntity } from '../features/billing/infrastructure/processed-webhook.orm-entity';
import { SubscriptionOrmEntity } from '../features/billing/infrastructure/subscription.orm-entity';
import { JobOrmEntity } from '../features/jobs/infrastructure/job.orm-entity';
import { MachineCategoryOrmEntity } from '../features/machine-categories/infrastructure/machine-category.orm-entity';
import { MachineOrmEntity } from '../features/machines/infrastructure/machine.orm-entity';
import { SavedJobOrmEntity } from '../features/saved-jobs/infrastructure/saved-job.orm-entity';
import { UserOrmEntity } from '../features/users/infrastructure/user.orm-entity';
import { MessageConversationOrmEntity } from '../features/messages/infrastructure/message-conversation.orm-entity';
import { MessageOrmEntity } from '../features/messages/infrastructure/message.orm-entity';
import { MessageReadStateOrmEntity } from '../features/messages/infrastructure/message-read-state.orm-entity';
import { WorkerMachineSkillOrmEntity } from '../features/worker-profiles/infrastructure/worker-machine-skill.orm-entity';
import { WorkerProfileOrmEntity } from '../features/worker-profiles/infrastructure/worker-profile.orm-entity';

const localProductionEnv = resolve(process.cwd(), '.env.production');
if (!process.env.DATABASE_URL && existsSync(localProductionEnv)) {
  process.loadEnvFile(localProductionEnv);
}

const migrationUrl = process.env.DATABASE_URL;
if (!migrationUrl) {
  throw new Error(
    'DATABASE_URL is required for TypeORM migrations and must be the direct database URL.',
  );
}

let migrationUrlObject: URL;
try {
  migrationUrlObject = new URL(migrationUrl);
} catch {
  throw new Error('DATABASE_URL must be a valid PostgreSQL URL.');
}

if (!['postgres:', 'postgresql:'].includes(migrationUrlObject.protocol)) {
  throw new Error('DATABASE_URL must use PostgreSQL.');
}
if (
  migrationUrlObject.hostname.endsWith('.neon.tech') &&
  migrationUrlObject.hostname.includes('-pooler')
) {
  throw new Error(
    'DATABASE_URL must use a direct endpoint, not a Neon pooler.',
  );
}

export default new DataSource({
  type: 'postgres',
  url: migrationUrl,
  uuidExtension: 'uuid-ossp',
  entities: [
    CompanyOrmEntity,
    CompanyMemberOrmEntity,
    JobApplicationOrmEntity,
    JobPostingUsageOrmEntity,
    MaintenanceStateOrmEntity,
    ProcessedWebhookOrmEntity,
    SubscriptionOrmEntity,
    JobOrmEntity,
    MachineCategoryOrmEntity,
    MachineOrmEntity,
    MessageConversationOrmEntity,
    MessageOrmEntity,
    MessageReadStateOrmEntity,
    SavedJobOrmEntity,
    UserOrmEntity,
    WorkerMachineSkillOrmEntity,
    WorkerProfileOrmEntity,
  ],
  migrations: [resolve(__dirname, 'migrations', '*.js')],
  migrationsTableName: 'typeorm_migrations',
  migrationsTransactionMode: 'all',
  synchronize: false,
  migrationsRun: false,
});
