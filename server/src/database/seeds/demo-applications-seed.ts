import type { QueryRunner } from 'typeorm';
import { CompanyOrmEntity } from '../../features/companies/infrastructure/company.orm-entity';
import { CompanyMemberOrmEntity } from '../../features/company-members/infrastructure/company-member.orm-entity';
import { JobApplicationOrmEntity } from '../../features/applications/infrastructure/job-application.orm-entity';
import { ApplicationStatus } from '../../features/applications/domain/application-status.enum';
import { JobOrmEntity } from '../../features/jobs/infrastructure/job.orm-entity';
import { JobStatus } from '../../features/jobs/domain/job-status.enum';
import { MachineCategoryOrmEntity } from '../../features/machine-categories/infrastructure/machine-category.orm-entity';
import { MachineOrmEntity } from '../../features/machines/infrastructure/machine.orm-entity';
import { UserOrmEntity } from '../../features/users/infrastructure/user.orm-entity';
import { UserType } from '../../features/users/domain/user-type.enum';
import { WorkerMachineSkillOrmEntity } from '../../features/worker-profiles/infrastructure/worker-machine-skill.orm-entity';
import { WorkerProfileOrmEntity } from '../../features/worker-profiles/infrastructure/worker-profile.orm-entity';
import { makeCandidates } from './demo-seed-data';
import {
  loadSeedEnvironment,
  makeSeedDataSource,
  parseSeedOptions,
  verifySeedTarget,
  type SeedOptions,
} from './seed-support';
import {
  APPLICATION_STATUS_WEIGHTS,
  buildApplicationSeedRows,
  type ApplicationSeedMatch,
  type ApplicationSeedRow,
} from './demo-application-seed-utils';
import { companies } from './demo-company-data';

const seedEntities = [
  CompanyOrmEntity,
  CompanyMemberOrmEntity,
  JobApplicationOrmEntity,
  JobOrmEntity,
  MachineCategoryOrmEntity,
  MachineOrmEntity,
  UserOrmEntity,
  WorkerMachineSkillOrmEntity,
  WorkerProfileOrmEntity,
];
const INSERT_BATCH_SIZE = 500;

function emailSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.|\.$/g, '');
}

function getDemoCandidateEmails(): string[] {
  return makeCandidates().map(
    (candidate) =>
      `${emailSlug(`${candidate.firstName}.${candidate.lastName}`)}@gmail.com`,
  );
}

async function verifyDemoSeedData(queryRunner: QueryRunner): Promise<void> {
  const companyNames = companies.map((company) => company.name);
  const candidateEmails = getDemoCandidateEmails();
  const expectedJobs = companies.reduce(
    (total, company) => total + company.roles.length,
    0,
  );
  const expectedSkills = makeCandidates().length * 4;
  const [counts] = (await queryRunner.query(
    `SELECT
       (SELECT COUNT(*)::int FROM companies WHERE name = ANY($1::varchar[])) AS companies,
       (SELECT COUNT(*)::int FROM jobs j JOIN companies c ON c.id = j."companyId" WHERE c.name = ANY($1::varchar[])) AS jobs,
       (SELECT COUNT(*)::int FROM users WHERE email = ANY($2::varchar[])) AS candidate_users,
       (SELECT COUNT(*)::int FROM worker_profiles p JOIN users u ON u.id = p."userId" WHERE u.email = ANY($2::varchar[])) AS candidate_profiles,
       (SELECT COUNT(*)::int FROM worker_machine_skills s JOIN worker_profiles p ON p.id = s."workerProfileId" JOIN users u ON u.id = p."userId" WHERE u.email = ANY($2::varchar[])) AS candidate_skills`,
    [companyNames, candidateEmails],
  )) as Array<{
    companies: number;
    jobs: number;
    candidate_users: number;
    candidate_profiles: number;
    candidate_skills: number;
  }>;

  const expected = {
    companies: companies.length,
    jobs: expectedJobs,
    candidate_users: candidateEmails.length,
    candidate_profiles: candidateEmails.length,
    candidate_skills: expectedSkills,
  };
  if (
    !counts ||
    Object.entries(expected).some(
      ([key, value]) => counts[key as keyof typeof expected] !== value,
    )
  ) {
    throw new Error(
      `Expected complete demo seed data ${JSON.stringify(expected)}; found ${JSON.stringify(counts)}. Refusing to seed applications.`,
    );
  }
}

async function findEligibleMatches(
  queryRunner: QueryRunner,
  now: Date,
): Promise<ApplicationSeedMatch[]> {
  const rows = (await queryRunner.query(
    `SELECT
       j.id AS "jobId",
       j."createdAt" AS "jobCreatedAt",
       j."machineId" AS "jobMachineId",
       j."experienceLevel" AS "jobExperienceLevel",
       p.id AS "workerProfileId",
       skill."machineId" AS "skillMachineId",
       skill."experienceLevel" AS "skillExperienceLevel"
     FROM jobs j
     INNER JOIN companies c ON c.id = j."companyId"
     INNER JOIN worker_machine_skills skill ON skill."machineId" = j."machineId"
     INNER JOIN worker_profiles p ON p.id = skill."workerProfileId"
     INNER JOIN users u ON u.id = p."userId"
     WHERE c.name = ANY($1::varchar[])
       AND u.email = ANY($2::varchar[])
       AND u."userType" = $3
       AND j.status = $4
       AND j."expiresAt" > $5
     ORDER BY j.id, p.id`,
    [
      companies.map((company) => company.name),
      getDemoCandidateEmails(),
      UserType.CANDIDATE,
      JobStatus.PUBLISHED,
      now,
    ],
  )) as ApplicationSeedMatch[];

  return rows;
}

async function insertApplications(
  queryRunner: QueryRunner,
  rows: ApplicationSeedRow[],
): Promise<ApplicationStatus[]> {
  const insertedStatuses: ApplicationStatus[] = [];
  for (let offset = 0; offset < rows.length; offset += INSERT_BATCH_SIZE) {
    const batch = rows.slice(offset, offset + INSERT_BATCH_SIZE);
    const parameters: unknown[] = [];
    const values = batch.map((row, rowIndex) => {
      const parameterStart = rowIndex * 5;
      parameters.push(
        row.jobId,
        row.workerProfileId,
        row.status,
        row.createdAt,
        row.updatedAt,
      );
      return `($${parameterStart + 1}, $${parameterStart + 2}, $${parameterStart + 3}, $${parameterStart + 4}, $${parameterStart + 5})`;
    });

    const inserted = (await queryRunner.query(
      `INSERT INTO job_applications ("jobId", "workerProfileId", status, "createdAt", "updatedAt")
       VALUES ${values.join(', ')}
       ON CONFLICT ("jobId", "workerProfileId") DO NOTHING
       RETURNING status`,
      parameters,
    )) as Array<{ status: ApplicationStatus }>;
    insertedStatuses.push(...inserted.map((row) => row.status));
  }
  return insertedStatuses;
}

function countStatuses(
  statuses: ApplicationStatus[],
): Partial<Record<ApplicationStatus, number>> {
  return statuses.reduce<Partial<Record<ApplicationStatus, number>>>(
    (counts, status) => {
      counts[status] = (counts[status] ?? 0) + 1;
      return counts;
    },
    {},
  );
}

async function main(): Promise<void> {
  const options: SeedOptions = parseSeedOptions(process.argv.slice(2));
  loadSeedEnvironment(options);
  const source = makeSeedDataSource(seedEntities, options);
  await source.initialize();
  const queryRunner = source.createQueryRunner();
  await queryRunner.connect();

  try {
    const target = await verifySeedTarget(queryRunner, source, options);
    const now = new Date();
    await queryRunner.startTransaction();
    try {
      await verifyDemoSeedData(queryRunner);
      const matches = await findEligibleMatches(queryRunner, now);
      const plannedRows = buildApplicationSeedRows(matches, now);
      const insertedStatuses = await insertApplications(
        queryRunner,
        plannedRows,
      );
      const duplicateCount = plannedRows.length - insertedStatuses.length;
      const statusCounts = countStatuses(insertedStatuses);

      if (options.dryRun) {
        await queryRunner.rollbackTransaction();
      } else {
        await queryRunner.commitTransaction();
      }

      const action = options.dryRun
        ? 'Dry run rolled back'
        : 'Applications committed';
      console.log(
        `${action}. target=${options.production ? 'production' : 'development'} database=${target.database} schema=${target.schema} eligible=${plannedRows.length} inserted=${insertedStatuses.length} skippedExisting=${duplicateCount} insertedStatuses=${JSON.stringify(statusCounts)} statusWeights=${JSON.stringify(Object.fromEntries(APPLICATION_STATUS_WEIGHTS))}`,
      );
    } catch (error) {
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }
      throw error;
    }
  } finally {
    await queryRunner.release();
    await source.destroy();
  }
}

main().catch((error: unknown) => {
  const message =
    error instanceof Error ? error.message : 'Demo application seed failed.';
  console.error(message);
  process.exitCode = 1;
});
