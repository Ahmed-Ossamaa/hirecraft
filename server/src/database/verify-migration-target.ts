import dataSource from './data-source';
import { verifyMigrationTarget } from './migration-target';

/** Verifies the configured migration target and prints its database identity. */
async function main(): Promise<void> {
  try {
    const target = await verifyMigrationTarget();
    console.log(
      `Verified database host=${target.host} database=${target.database} schema=${target.schema} PostgreSQL=${target.serverVersion}`,
    );
  } finally {
    if (dataSource.isInitialized) await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error
      ? error.message
      : 'Migration target verification failed.',
  );
  process.exitCode = 1;
});
