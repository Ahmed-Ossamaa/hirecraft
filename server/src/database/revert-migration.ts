import dataSource from './data-source';
import { verifyMigrationTarget } from './migration-target';

/** Reverts the latest migration after verifying the configured database target. */
async function main(): Promise<void> {
  try {
    const target = await verifyMigrationTarget();
    console.log(
      `Reverting the latest migration on verified database host=${target.host} database=${target.database} schema=${target.schema}.`,
    );
    await dataSource.undoLastMigration({ transaction: 'all' });
    console.log('Latest migration reverted.');
  } finally {
    if (dataSource.isInitialized) await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error
      ? (error.stack ?? error.message)
      : 'Migration rollback failed.',
  );
  process.exitCode = 1;
});
