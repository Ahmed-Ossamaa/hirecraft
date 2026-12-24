import dataSource from './data-source';
import { verifyMigrationTarget } from './migration-target';

/** Applies pending migrations after verifying the configured database target. */
async function main(): Promise<void> {
  try {
    const target = await verifyMigrationTarget();
    console.log(
      `Applying pending migrations to verified database host=${target.host} database=${target.database} schema=${target.schema}.`,
    );
    const migrations = await dataSource.runMigrations({ transaction: 'all' });
    if (migrations.length === 0) {
      console.log('No pending migrations.');
      return;
    }
    for (const migration of migrations) {
      console.log(`Applied migration ${migration.name}.`);
    }
  } finally {
    if (dataSource.isInitialized) await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error
      ? (error.stack ?? error.message)
      : 'Migration execution failed.',
  );
  process.exitCode = 1;
});
