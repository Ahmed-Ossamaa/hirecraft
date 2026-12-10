import * as bcrypt from 'bcrypt';
import { UserType } from '../../features/users/domain/user-type.enum';
import {
  loadSeedEnvironment,
  makeSeedDataSource,
  parseSeedOptions,
  verifySeedTarget,
  type SeedOptions,
} from './seed-support';

const adminAccountBase = {
  firstName: 'Platform',
  lastName: 'Admin',
  userType: UserType.PLATFORM_ADMIN,
} as const;
const passwordEnvironmentVariable = 'SEED_INITIAL_ADMIN_PASSWORD';
const passwordRounds = 10;

async function main(): Promise<void> {
  const options: SeedOptions = parseSeedOptions(process.argv.slice(2));
  loadSeedEnvironment(options);
  const initialAdminPassword = process.env[passwordEnvironmentVariable];
  if (!initialAdminPassword) {
    throw new Error(
      `${passwordEnvironmentVariable} must be set in the selected environment or supplied to the one-off command.`,
    );
  }
  const configuredEmail = process.env.SEED_ADMIN_EMAIL?.trim();
  const email = options.production
    ? configuredEmail
    : configuredEmail || 'admin@tech.com';
  if (!email) {
    throw new Error(
      'Production admin seeding requires SEED_ADMIN_EMAIL to be set explicitly.',
    );
  }

  const adminAccount = { ...adminAccountBase, email };
  // This seed uses raw SQL only. Avoid TypeORM entity metadata initialization,
  // which would require loading every entity referenced by UserOrmEntity's relations.
  const source = makeSeedDataSource([], options);

  await source.initialize();
  const runner = source.createQueryRunner();
  try {
    await runner.connect();
    const identity = await verifySeedTarget(runner, source, options);

    await runner.startTransaction();
    try {
      const [existing] = (await runner.query(
        `SELECT email, "passwordHash", "firstName", "lastName", "userType", "isBanned", "isEmailVerified"
       FROM users WHERE email=$1`,
        [adminAccount.email],
      )) as Array<{
        email: string;
        passwordHash: string;
        firstName: string;
        lastName: string;
        userType: UserType;
        isBanned: boolean;
        isEmailVerified: boolean;
      }>;
      if (existing) {
        const matches =
          existing.email === adminAccount.email &&
          existing.firstName === adminAccount.firstName &&
          existing.lastName === adminAccount.lastName &&
          existing.userType === adminAccount.userType &&
          !existing.isBanned &&
          existing.isEmailVerified &&
          (await bcrypt.compare(initialAdminPassword, existing.passwordHash));
        if (!matches)
          throw new Error(
            `${email} exists with different account details or password; no changes made.`,
          );
        await runner.rollbackTransaction();
        console.log(
          `Admin account already exists and is valid; no changes made. target=${options.production ? 'production' : 'development'} database=${identity.database}`,
        );
        return;
      }

      const passwordHash = await bcrypt.hash(
        initialAdminPassword,
        passwordRounds,
      );
      await runner.query(
        `INSERT INTO users (email, "passwordHash", "firstName", "lastName", "userType", "isBanned", "isEmailVerified")
       VALUES ($1,$2,$3,$4,$5,false,true)`,
        [
          adminAccount.email,
          passwordHash,
          adminAccount.firstName,
          adminAccount.lastName,
          adminAccount.userType,
        ],
      );
      if (options.dryRun) {
        await runner.rollbackTransaction();
        console.log(
          `Admin seed dry run valid; transaction rolled back. target=${options.production ? 'production' : 'development'} database=${identity.database} email=${email}`,
        );
      } else {
        await runner.commitTransaction();
        console.log(
          `Seeded the active, verified Platform Admin account. target=${options.production ? 'production' : 'development'} database=${identity.database} email=${email}`,
        );
      }
    } catch (error) {
      if (runner.isTransactionActive) await runner.rollbackTransaction();
      throw error;
    }
  } finally {
    await runner.release();
    await source.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : 'Admin account seed failed.',
  );
  process.exitCode = 1;
});
