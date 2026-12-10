import * as bcrypt from 'bcrypt';
import type { QueryRunner } from 'typeorm';
import { CompanyMemberStatus } from '../../features/company-members/domain/company-member-status.enum';
import { CompanyRole } from '../../features/company-members/domain/company-role.enum';
import { ExperienceLevel } from '../../features/jobs/domain/exp-level.enum';
import { JobStatus } from '../../features/jobs/domain/job-status.enum';
import { JobType } from '../../features/jobs/domain/job-type.enum';
import { EducationLevel } from '../../features/worker-profiles/domain/educational-lvl.enum';
import { Gender } from '../../features/users/domain/gender.enum';
import { UserType } from '../../features/users/domain/user-type.enum';
import { CompanyOrmEntity } from '../../features/companies/infrastructure/company.orm-entity';
import { CompanyMemberOrmEntity } from '../../features/company-members/infrastructure/company-member.orm-entity';
import { JobOrmEntity } from '../../features/jobs/infrastructure/job.orm-entity';
import { MachineCategoryOrmEntity } from '../../features/machine-categories/infrastructure/machine-category.orm-entity';
import { MachineOrmEntity } from '../../features/machines/infrastructure/machine.orm-entity';
import { UserOrmEntity } from '../../features/users/infrastructure/user.orm-entity';
import { WorkerMachineSkillOrmEntity } from '../../features/worker-profiles/infrastructure/worker-machine-skill.orm-entity';
import { WorkerProfileOrmEntity } from '../../features/worker-profiles/infrastructure/worker-profile.orm-entity';
import {
  baseRequirements,
  companies,
  employerPeople,
  machineCatalog,
  makeCandidates,
} from './demo-seed-data';
import {
  loadSeedEnvironment,
  makeSeedDataSource,
  parseSeedOptions,
  verifySeedTarget,
  type SeedOptions,
} from './seed-support';

const SEED_START = Date.UTC(2026, 6, 1, 0, 0, 0);
const SEED_END = Date.UTC(2026, 11, 8, 23, 59, 59, 999);
const PASSWORD_ENV = 'SEED_INITIAL_PASSWORD';
const PASSWORD_ROUNDS = 10;

const seedEntities = [
  CompanyOrmEntity,
  CompanyMemberOrmEntity,
  JobOrmEntity,
  MachineCategoryOrmEntity,
  MachineOrmEntity,
  UserOrmEntity,
  WorkerMachineSkillOrmEntity,
  WorkerProfileOrmEntity,
];

class SeedRandom {
  private state: number;
  constructor(seed: number) {
    this.state = seed >>> 0;
  }
  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let value = this.state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }
  pick<T>(items: readonly T[]): T {
    return items[this.int(0, items.length - 1)];
  }
}

function timestampBetween(
  random: SeedRandom,
  start: number,
  end: number,
): Date {
  return new Date(start + Math.floor(random.next() * (end - start + 1)));
}

function plusDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

function threeYearsAfter(date: Date): Date {
  const result = new Date(date);
  result.setUTCFullYear(result.getUTCFullYear() + 3);
  return result;
}

function emailSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.|\.$/g, '');
}

function validateSeedDefinitions(): void {
  if (companies.length !== 10)
    throw new Error(`Expected 10 companies; found ${companies.length}.`);
  if (companies.some((company) => company.roles.length !== 15)) {
    throw new Error('Every company must define exactly 15 jobs.');
  }
  const allMachineNames = new Set<string>();
  const allCategoryNames = new Set<string>();
  for (const category of machineCatalog) {
    if (
      !category.nameAr.trim() ||
      !/\p{Script=Arabic}/u.test(category.nameAr)
    ) {
      throw new Error(
        `Category ${category.nameEn} is missing a valid Arabic name.`,
      );
    }
    if (allCategoryNames.has(category.nameEn.toLowerCase()))
      throw new Error(`Duplicate category: ${category.nameEn}`);
    allCategoryNames.add(category.nameEn.toLowerCase());
    for (const machine of category.machines) {
      if (
        !machine.nameAr.trim() ||
        !/\p{Script=Arabic}/u.test(machine.nameAr)
      ) {
        throw new Error(
          `Machine ${machine.nameEn} is missing a valid Arabic name.`,
        );
      }
      const key = machine.nameEn.toLowerCase();
      if (allMachineNames.has(key))
        throw new Error(`Duplicate machine: ${machine.nameEn}`);
      allMachineNames.add(key);
    }
  }
  for (const company of companies) {
    for (const job of company.roles) {
      if (!allMachineNames.has(job.machine.toLowerCase())) {
        throw new Error(
          `${company.name} job references unknown machine ${job.machine}.`,
        );
      }
      if (
        !job.title.trim() ||
        !job.duty.trim() ||
        job.requirements.length < 2
      ) {
        throw new Error(`${company.name} has an incomplete job definition.`);
      }
    }
  }
  const candidates = makeCandidates();
  if (candidates.length !== 50)
    throw new Error(`Expected 50 candidates; found ${candidates.length}.`);
  if (
    new Set(
      candidates.map((candidate) =>
        candidateEmail(candidate.firstName, candidate.lastName),
      ),
    ).size !== 50
  ) {
    throw new Error('Candidate emails must be unique.');
  }
}

function employerEmail(firstName: string, domain: string): string {
  return `${firstName.toLowerCase()}@${domain}`;
}

function candidateEmail(firstName: string, lastName: string): string {
  return `${emailSlug(`${firstName}.${lastName}`)}@gmail.com`;
}

function phonePrefix(country: string): string {
  const prefixes: Record<string, string> = {
    Egypt: '+20 10',
    'Saudi Arabia': '+966 5',
    'United Arab Emirates': '+971 5',
    Jordan: '+962 7',
    Oman: '+968 9',
    Qatar: '+974 3',
    Kuwait: '+965 5',
    Bahrain: '+973 3',
  };
  return prefixes[country] ?? '+20 10';
}

function candidateSkillCategory(title: string): number {
  const categoryByTitle: Record<string, string> = {
    'CNC Machinist': 'CNC Machines',
    'Industrial Electrician': 'Electrical and Power Systems',
    'Maintenance Technician': 'Industrial Automation and Robotics',
    'Textile Machine Technician': 'Textile Machinery',
    'Food Production Operator': 'Food Processing',
    'Packaging Line Operator': 'Packaging Machines',
    'Welding Fabricator': 'Welding Machines',
    'Automotive Diagnostic Technician': 'Automotive Assembly and Service',
    'Injection Molding Technician': 'Injection Molding',
    'Printing Press Operator': 'Printing Press',
    'HVAC Technician': 'HVAC and Refrigeration',
    'Woodworking Machine Operator': 'Woodworking Machinery',
    'Quality Control Inspector': 'Industrial Automation and Robotics',
    'Industrial Mechanic': 'Foundry and Heat Treatment',
    'PLC Technician': 'Industrial Automation and Robotics',
  };
  const categoryName = categoryByTitle[title] ?? 'CNC Machines';
  const index = machineCatalog.findIndex(
    (category) => category.nameEn === categoryName,
  );
  if (index < 0)
    throw new Error(
      `Candidate profile references unknown machine category ${categoryName}.`,
    );
  return index;
}

async function findExistingSeedState(
  queryRunner: QueryRunner,
): Promise<'empty' | 'complete'> {
  const employerEmails = companies.flatMap((company) =>
    employerPeople.map((person) =>
      employerEmail(person.firstName, company.domain),
    ),
  );
  const candidateEmails = makeCandidates().map((candidate) =>
    candidateEmail(candidate.firstName, candidate.lastName),
  );
  const userCountRows = (await queryRunner.query(
    `SELECT COUNT(*)::int AS count FROM users WHERE email = ANY($1::varchar[])`,
    [[...employerEmails, ...candidateEmails]],
  )) as Array<{ count: number }>;
  const userCount = Number(userCountRows[0]?.count ?? 0);
  if (userCount === 0) {
    const collisions = (await queryRunner.query(
      `SELECT COUNT(*)::int AS companies FROM companies WHERE name = ANY($1::varchar[])`,
      [companies.map((company) => company.name)],
    )) as Array<{ companies: number }>;
    if (Number(collisions[0].companies)) {
      throw new Error(
        'Company names already exist without seed accounts; refusing to duplicate or modify existing data.',
      );
    }
    return 'empty';
  }
  if (userCount !== 80)
    throw new Error(
      `Found ${userCount} of 80 seed account emails; partial or conflicting seed state. Aborting.`,
    );

  const catalogRows = (await queryRunner.query(
    `SELECT (SELECT COUNT(*)::int FROM machine_categories WHERE "nameEn" = ANY($1::varchar[])) AS categories,
            (SELECT COUNT(*)::int FROM machines WHERE "nameEn" = ANY($2::varchar[])) AS machines`,
    [
      machineCatalog.map((item) => item.nameEn),
      machineCatalog.flatMap((item) =>
        item.machines.map((machine) => machine.nameEn),
      ),
    ],
  )) as Array<{ categories: number; machines: number }>;
  const expectedMachines = machineCatalog.reduce(
    (count, category) => count + category.machines.length,
    0,
  );
  const catalogPairCounts = (await queryRunner.query(
    `SELECT
       (SELECT COUNT(*)::int FROM unnest($1::varchar[], $2::varchar[]) AS expected(en, ar)
        JOIN machine_categories c ON c."nameEn"=expected.en AND c."nameAr"=expected.ar) AS categories,
       (SELECT COUNT(*)::int FROM unnest($3::varchar[], $4::varchar[], $5::varchar[]) AS expected(en, ar, category)
        JOIN machine_categories c ON c."nameEn"=expected.category
        JOIN machines m ON m."nameEn"=expected.en AND m."nameAr"=expected.ar AND m."categoryId"=c.id) AS machines`,
    [
      machineCatalog.map((category) => category.nameEn),
      machineCatalog.map((category) => category.nameAr),
      machineCatalog.flatMap((category) =>
        category.machines.map((machine) => machine.nameEn),
      ),
      machineCatalog.flatMap((category) =>
        category.machines.map((machine) => machine.nameAr),
      ),
      machineCatalog.flatMap((category) =>
        category.machines.map(() => category.nameEn),
      ),
    ],
  )) as Array<{ categories: number; machines: number }>;
  if (
    Number(catalogPairCounts[0].categories) !== machineCatalog.length ||
    Number(catalogPairCounts[0].machines) !== expectedMachines
  ) {
    throw new Error(
      'Machine catalog contains an unexpected bilingual name or category relationship.',
    );
  }
  const categoryCount = Number(catalogRows[0]?.categories ?? 0);
  const machineCount = Number(catalogRows[0]?.machines ?? 0);
  if (
    categoryCount !== machineCatalog.length ||
    machineCount !== expectedMachines
  ) {
    throw new Error(
      'Seed accounts exist but the machine catalog is incomplete or conflicting. Aborting.',
    );
  }

  const checks = (await queryRunner.query(
    `SELECT
       (SELECT COUNT(*)::int FROM companies c JOIN company_members cm ON cm."companyId" = c.id JOIN users u ON u.id = cm."userId" WHERE u.email = ANY($1::varchar[])) AS companies,
       (SELECT COUNT(*)::int FROM company_members cm JOIN users u ON u.id = cm."userId" WHERE u.email = ANY($2::varchar[])) AS memberships,
       (SELECT COUNT(*)::int FROM jobs j JOIN companies c ON c.id = j."companyId" WHERE c.name = ANY($3::varchar[])) AS jobs,
       (SELECT COUNT(*)::int FROM worker_profiles p JOIN users u ON u.id = p."userId" WHERE u.email = ANY($4::varchar[])) AS profiles,
       (SELECT COUNT(*)::int FROM worker_machine_skills s JOIN worker_profiles p ON p.id = s."workerProfileId" JOIN users u ON u.id = p."userId" WHERE u.email = ANY($4::varchar[])) AS skills,
       (SELECT COUNT(*)::int FROM users WHERE email = ANY($5::varchar[]) AND ("isEmailVerified" = false OR "isBanned" = true OR "avatarURL" IS NOT NULL OR "avatarPublicId" IS NOT NULL OR "hashedVerifyEmailToken" IS NOT NULL OR "verifyEmailTokenExpiresAt" IS NOT NULL OR "hashedResetPasswordToken" IS NOT NULL OR "resetPasswordExpiresAt" IS NOT NULL OR "hashedInviteToken" IS NOT NULL OR "inviteTokenExpiresAt" IS NOT NULL OR "hashedRefreshToken" IS NOT NULL)) AS "invalidUsers"`,
    [
      companies.map((company) =>
        employerEmail(employerPeople[0].firstName, company.domain),
      ),
      employerEmails,
      companies.map((company) => company.name),
      candidateEmails,
      [...employerEmails, ...candidateEmails],
    ],
  )) as Array<{
    companies: number;
    memberships: number;
    jobs: number;
    profiles: number;
    skills: number;
    invalidUsers: number;
  }>;
  const check = checks[0];
  const expectedSkills = 50 * 4;
  if (
    Number(check.companies) !== 10 ||
    Number(check.memberships) !== 30 ||
    Number(check.jobs) !== 150 ||
    Number(check.profiles) !== 50 ||
    Number(check.skills) !== expectedSkills ||
    Number(check.invalidUsers) !== 0
  ) {
    throw new Error(
      `Existing seed records do not match the complete expected shape ${JSON.stringify({ companies: check.companies, memberships: check.memberships, jobs: check.jobs, profiles: check.profiles, skills: check.skills, invalidUsers: check.invalidUsers })}; refusing to overwrite or append.`,
    );
  }
  return 'complete';
}

async function insertCatalog(
  queryRunner: QueryRunner,
  random: SeedRandom,
): Promise<{
  categories: Map<string, { id: string; createdAt: Date }>;
  machines: Map<
    string,
    { id: string; categoryId: string; createdAt: Date; categoryCreatedAt: Date }
  >;
}> {
  const categoryIds = new Map<string, { id: string; createdAt: Date }>();
  const machineIds = new Map<
    string,
    { id: string; categoryId: string; createdAt: Date; categoryCreatedAt: Date }
  >();
  const categoryCreated = new Date(SEED_START);
  for (const category of machineCatalog) {
    const existingCategories = (await queryRunner.query(
      `SELECT id, "nameAr", "createdAt" FROM machine_categories WHERE "nameEn"=$1`,
      [category.nameEn],
    )) as Array<{ id: string; nameAr: string; createdAt: Date }>;
    if (existingCategories.length > 1)
      throw new Error(`Multiple existing categories match ${category.nameEn}.`);
    let categoryId: string;
    if (existingCategories.length === 1) {
      if (existingCategories[0].nameAr !== category.nameAr)
        throw new Error(
          `Existing category ${category.nameEn} has a conflicting Arabic name.`,
        );
      categoryId = existingCategories[0].id;
    } else {
      const categoryResult = (await queryRunner.query(
        `INSERT INTO machine_categories ("nameEn", "nameAr", "createdAt") VALUES ($1, $2, $3) RETURNING id`,
        [category.nameEn, category.nameAr, categoryCreated],
      )) as Array<{ id: string }>;
      categoryId = categoryResult[0].id;
    }
    const actualCategoryCreatedAt =
      existingCategories.length === 1
        ? new Date(existingCategories[0].createdAt)
        : new Date(SEED_START);
    if (actualCategoryCreatedAt.getTime() > SEED_END) {
      throw new Error(
        `Category ${category.nameEn} was created after the requested seed date range.`,
      );
    }
    categoryIds.set(category.nameEn, {
      id: categoryId,
      createdAt: actualCategoryCreatedAt,
    });
    for (const machine of category.machines) {
      const existingMachines = (await queryRunner.query(
        `SELECT id, "nameAr", "categoryId", "createdAt" FROM machines WHERE "nameEn"=$1`,
        [machine.nameEn],
      )) as Array<{
        id: string;
        nameAr: string;
        categoryId: string;
        createdAt: Date;
      }>;
      if (existingMachines.length > 1)
        throw new Error(`Multiple existing machines match ${machine.nameEn}.`);
      if (existingMachines.length === 1) {
        const existing = existingMachines[0];
        if (
          existing.nameAr !== machine.nameAr ||
          existing.categoryId !== categoryId
        ) {
          throw new Error(
            `Existing machine ${machine.nameEn} has a conflicting translation or category relationship.`,
          );
        }
        const createdAt = new Date(existing.createdAt);
        if (
          createdAt.getTime() < actualCategoryCreatedAt.getTime() ||
          createdAt.getTime() > SEED_END
        ) {
          throw new Error(
            `Existing machine ${machine.nameEn} has an invalid creation date for the requested seed timeline.`,
          );
        }
        machineIds.set(machine.nameEn, {
          id: existing.id,
          categoryId,
          createdAt,
          categoryCreatedAt: actualCategoryCreatedAt,
        });
      } else {
        const createdAt = timestampBetween(
          random,
          SEED_START,
          Date.UTC(2026, 7, 15, 23, 59, 59),
        );
        const machineResult = (await queryRunner.query(
          `INSERT INTO machines ("nameEn", "nameAr", "categoryId", "createdAt") VALUES ($1, $2, $3, $4) RETURNING id`,
          [machine.nameEn, machine.nameAr, categoryId, createdAt],
        )) as Array<{ id: string }>;
        machineIds.set(machine.nameEn, {
          id: machineResult[0].id,
          categoryId,
          createdAt,
          categoryCreatedAt: actualCategoryCreatedAt,
        });
      }
    }
  }
  return { categories: categoryIds, machines: machineIds };
}

async function insertUser(
  queryRunner: QueryRunner,
  values: {
    email: string;
    firstName: string;
    lastName: string;
    userType: UserType;
    password: string;
    phoneNumber: string;
    gender: Gender;
    dob: string;
    createdAt: Date;
  },
): Promise<string> {
  const passwordHash = await bcrypt.hash(values.password, PASSWORD_ROUNDS);
  const rows = (await queryRunner.query(
    `INSERT INTO users (email, "passwordHash", "firstName", "lastName", "userType", "phoneNumber", gender, dob, "isBanned", "isEmailVerified", "createdAt", "updatedAt")
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,false,true,$9,$9) RETURNING id`,
    [
      values.email,
      passwordHash,
      values.firstName,
      values.lastName,
      values.userType,
      values.phoneNumber,
      values.gender,
      values.dob,
      values.createdAt,
    ],
  )) as Array<{ id: string }>;
  return rows[0].id;
}

async function insertCompany(
  queryRunner: QueryRunner,
  company: (typeof companies)[number],
  createdAt: Date,
): Promise<string> {
  const rows = (await queryRunner.query(
    `INSERT INTO companies (name, description, country, city, address, email, phone, specialties, website, "foundedYear", size, industry, "createdAt", "updatedAt")
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$13) RETURNING id`,
    [
      company.name,
      company.description,
      company.country,
      company.city,
      company.address,
      `contact@${company.domain}`,
      company.phone,
      company.specialties,
      company.website,
      company.foundedYear,
      company.size,
      company.industry,
      createdAt,
    ],
  )) as Array<{ id: string }>;
  return rows[0].id;
}

function seniorityFor(
  index: number,
  requirements: string[],
): { level: ExperienceLevel; years: number } {
  const statedYears = requirements
    .map((requirement) =>
      requirement.match(/(?:at least|minimum of)\s+(\d+)\s+years?/i),
    )
    .find((match) => match)?.[1];
  const years = statedYears ? Number(statedYears) : [1, 2, 3, 4, 5][index % 5];
  const level =
    years <= 1
      ? ExperienceLevel.ENTRY_LEVEL
      : years <= 4
        ? ExperienceLevel.SKILLED
        : years <= 9
          ? ExperienceLevel.SENIOR
          : ExperienceLevel.EXPERT;
  return { level, years };
}

async function insertJobs(
  queryRunner: QueryRunner,
  companyId: string,
  authors: string[],
  company: (typeof companies)[number],
  machines: Map<
    string,
    { id: string; categoryId: string; createdAt: Date; categoryCreatedAt: Date }
  >,
  companyCreatedAt: Date,
  random: SeedRandom,
): Promise<void> {
  for (let index = 0; index < company.roles.length; index++) {
    const position = company.roles[index];
    const machine = machines.get(position.machine);
    if (!machine)
      throw new Error(`Missing machine ID for ${position.machine}.`);
    const earliest = Math.max(
      companyCreatedAt.getTime(),
      machine.createdAt.getTime(),
      machine.categoryCreatedAt.getTime(),
    );
    if (earliest > SEED_END - 48 * 60 * 60 * 1000) {
      throw new Error(
        `The creation date of ${position.machine} leaves no valid seeded job publication window.`,
      );
    }
    const createdAt = timestampBetween(
      random,
      earliest,
      SEED_END - 48 * 60 * 60 * 1000,
    );
    const publishedAt = plusDays(createdAt, random.int(0, 2));
    const seniority = seniorityFor(
      index + (company.salaryBase % 7),
      position.requirements,
    );
    const minimumSalary =
      Math.round(
        (company.salaryBase * (0.78 + seniority.years * 0.018)) / 100,
      ) * 100;
    const maximumSalary =
      Math.round((minimumSalary * (1.2 + (index % 4) * 0.04)) / 100) * 100;
    const description = `${company.name} is hiring a ${position.title} to support ${company.workContext}. In this role, you will ${position.duty}. You will coordinate with production, maintenance and quality colleagues, keep shift records accurate, and raise equipment or product issues before they affect downstream operations. The position is based at our ${company.city} site and follows the plant's documented safety and quality procedures.`;
    const requirements = [...position.requirements, ...baseRequirements];
    const expiresAt = threeYearsAfter(publishedAt);
    await queryRunner.query(
      `INSERT INTO jobs ("companyId", "authorId", title, description, status, "jobType", "machineCategoryId", "machineId", "experienceLevel", "yearsOfExperience", requirements, country, city, "salaryRange", "salaryCurrency", "publishedAt", "expiresAt", "createdAt", "updatedAt")
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$18)`,
      [
        companyId,
        authors[index % authors.length],
        position.title,
        description,
        JobStatus.PUBLISHED,
        [JobType.FULL_TIME, JobType.CONTRACT, JobType.PART_TIME][index % 3],
        machine.categoryId,
        machine.id,
        seniority.level,
        seniority.years,
        requirements,
        company.country,
        company.city,
        `${minimumSalary}- ${maximumSalary}`,
        company.salaryCurrency,
        publishedAt,
        expiresAt,
        createdAt,
      ],
    );
  }
}

async function insertWorkerProfiles(
  queryRunner: QueryRunner,
  machines: Map<
    string,
    { id: string; categoryId: string; createdAt: Date; categoryCreatedAt: Date }
  >,
  random: SeedRandom,
  password: string,
): Promise<{ profiles: number; skills: number }> {
  const candidates = makeCandidates();
  const categoryList = machineCatalog;
  let skillsInserted = 0;
  for (let index = 0; index < candidates.length; index++) {
    const candidate = candidates[index];
    const accountCreatedAt = timestampBetween(random, SEED_START, SEED_END);
    const birthYear = random.int(1972, 2004);
    const dob = `${birthYear}-${String(random.int(1, 12)).padStart(2, '0')}-${String(random.int(1, 28)).padStart(2, '0')}`;
    const email = candidateEmail(candidate.firstName, candidate.lastName);
    const phone = `${phonePrefix(candidate.country)} ${String(10000000 + index * 1379).slice(-8)}`;
    const userId = await insertUser(queryRunner, {
      email,
      firstName: candidate.firstName,
      lastName: candidate.lastName,
      userType: UserType.CANDIDATE,
      password,
      phoneNumber: phone,
      gender: index % 2 === 0 ? Gender.FEMALE : Gender.MALE,
      dob,
      createdAt: accountCreatedAt,
    });
    const profileCreatedAt = new Date(
      Math.min(
        SEED_END,
        plusDays(accountCreatedAt, random.int(0, 3)).getTime(),
      ),
    );
    const educationLevel = candidate.education as EducationLevel;
    const profileRows = (await queryRunner.query(
      `INSERT INTO worker_profiles ("userId", title, "lastCompany", bio, country, city, "educationLevel", "educationDetails", "createdAt", "updatedAt")
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$9) RETURNING id`,
      [
        userId,
        candidate.title,
        candidate.lastCompany,
        candidate.bio,
        candidate.country,
        candidate.city,
        educationLevel,
        candidate.educationDetails,
        profileCreatedAt,
      ],
    )) as Array<{ id: string }>;
    const profileId = profileRows[0].id;

    const preferredCategory =
      categoryList[candidateSkillCategory(candidate.title)];
    const selectedMachines = [
      preferredCategory.machines[index % preferredCategory.machines.length]
        .nameEn,
      categoryList[(index + 4) % categoryList.length].machines[
        (index + 1) %
          categoryList[(index + 4) % categoryList.length].machines.length
      ].nameEn,
      categoryList[(index + 9) % categoryList.length].machines[
        (index + 2) %
          categoryList[(index + 9) % categoryList.length].machines.length
      ].nameEn,
      categoryList[(index + 12) % categoryList.length].machines[
        (index + 3) %
          categoryList[(index + 12) % categoryList.length].machines.length
      ].nameEn,
    ];
    const uniqueMachines = [...new Set(selectedMachines)];
    for (let skillIndex = 0; skillIndex < uniqueMachines.length; skillIndex++) {
      const machine = machines.get(uniqueMachines[skillIndex]);
      if (!machine)
        throw new Error(
          `Missing candidate skill machine ${uniqueMachines[skillIndex]}.`,
        );
      const years = random.int(0, candidate.yearsExperience);
      const level =
        years < 2
          ? ExperienceLevel.ENTRY_LEVEL
          : years < 6
            ? ExperienceLevel.SKILLED
            : years < 10
              ? ExperienceLevel.SENIOR
              : ExperienceLevel.EXPERT;
      await queryRunner.query(
        `INSERT INTO worker_machine_skills ("workerProfileId", "machineId", "experienceLevel", "yearsOfExperience") VALUES ($1,$2,$3,$4)`,
        [profileId, machine.id, level, years],
      );
      skillsInserted++;
    }
  }
  return { profiles: candidates.length, skills: skillsInserted };
}

async function insertEmployersAndCompanies(
  queryRunner: QueryRunner,
  random: SeedRandom,
  machines: Map<
    string,
    { id: string; categoryId: string; createdAt: Date; categoryCreatedAt: Date }
  >,
  password: string,
): Promise<{ employers: number; memberships: number; jobs: number }> {
  let employersInserted = 0;
  let membershipsInserted = 0;
  let jobsInserted = 0;
  for (const [companyIndex, company] of companies.entries()) {
    const earliestAdmin = timestampBetween(
      random,
      SEED_START,
      Date.UTC(2026, 8, 30, 23, 59, 59),
    );
    const admin = employerPeople[0];
    const adminId = await insertUser(queryRunner, {
      email: employerEmail(admin.firstName, company.domain),
      firstName: 'Ahmed',
      lastName: `${['Hassan', 'Mansour', 'Fawzy', 'Nabil', 'Rashad'][companyIndex % 5]}`,
      userType: UserType.EMPLOYER,
      password,
      phoneNumber: `${phonePrefix(company.country)} ${String(22000000 + companyIndex * 137).slice(-8)}`,
      gender: Gender.MALE,
      dob: `198${companyIndex % 8}-0${(companyIndex % 8) + 1}-12`,
      createdAt: earliestAdmin,
    });
    employersInserted++;
    const companyId = await insertCompany(queryRunner, company, earliestAdmin);
    const memberIds: string[] = [adminId];
    for (
      let personIndex = 1;
      personIndex < employerPeople.length;
      personIndex++
    ) {
      const person = employerPeople[personIndex];
      const createdAt =
        personIndex === 1
          ? new Date(earliestAdmin)
          : timestampBetween(
              random,
              earliestAdmin.getTime(),
              Date.UTC(2026, 8, 30, 23, 59, 59, 999),
            );
      const memberId = await insertUser(queryRunner, {
        email: employerEmail(person.firstName, company.domain),
        firstName: personIndex === 1 ? 'Mariam' : 'Omar',
        lastName:
          personIndex === 1
            ? ['Nabil', 'Adel', 'Samir', 'Tawfik', 'Gamal'][companyIndex % 5]
            : ['Farouk', 'Khaled', 'Amin', 'Salah', 'Maher'][companyIndex % 5],
        userType: UserType.EMPLOYER,
        password,
        phoneNumber: `${phonePrefix(company.country)} ${String(33000000 + (companyIndex * 3 + personIndex) * 137).slice(-8)}`,
        gender: personIndex === 1 ? Gender.FEMALE : Gender.MALE,
        dob: `${1985 + ((companyIndex + personIndex) % 12)}-${String(1 + (companyIndex % 12)).padStart(2, '0')}-18`,
        createdAt,
      });
      employersInserted++;
      memberIds.push(memberId);
    }
    const membershipRoles = [
      CompanyRole.ADMIN,
      CompanyRole.HIRING_MANAGER,
      CompanyRole.STAFF,
    ];
    for (let memberIndex = 0; memberIndex < memberIds.length; memberIndex++) {
      const userCreatedRows = (await queryRunner.query(
        `SELECT "createdAt" FROM users WHERE id=$1`,
        [memberIds[memberIndex]],
      )) as Array<{ createdAt: Date }>;
      const joinedAt = new Date(userCreatedRows[0].createdAt);
      if (joinedAt.getTime() < earliestAdmin.getTime())
        throw new Error('Membership would predate the company.');
      await queryRunner.query(
        `INSERT INTO company_members ("userId", "companyId", role, status, "joinedAt", "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$5,$5)`,
        [
          memberIds[memberIndex],
          companyId,
          membershipRoles[memberIndex],
          CompanyMemberStatus.ACTIVE,
          joinedAt,
        ],
      );
      membershipsInserted++;
    }
    const jobAuthors = memberIds.slice(0, 2);
    await insertJobs(
      queryRunner,
      companyId,
      jobAuthors,
      company,
      machines,
      earliestAdmin,
      random,
    );
    jobsInserted += 15;
  }
  return {
    employers: employersInserted,
    memberships: membershipsInserted,
    jobs: jobsInserted,
  };
}

async function validateInsertedData(
  queryRunner: QueryRunner,
  password: string,
): Promise<void> {
  const companyNames = companies.map((company) => company.name);
  const employerEmails = companies.flatMap((company) =>
    employerPeople.map((person) =>
      employerEmail(person.firstName, company.domain),
    ),
  );
  const candidateEmails = makeCandidates().map((candidate) =>
    candidateEmail(candidate.firstName, candidate.lastName),
  );
  const results = (await queryRunner.query(
    `SELECT
      (SELECT COUNT(*)::int FROM users WHERE email=ANY($2::varchar[]) AND "userType"='EMPLOYER') AS employers,
      (SELECT COUNT(*)::int FROM users WHERE email=ANY($3::varchar[]) AND "userType"='CANDIDATE') AS candidates,
      (SELECT COUNT(*)::int FROM companies WHERE name = ANY($1::varchar[])) AS companies,
      (SELECT COUNT(*)::int FROM company_members cm JOIN companies c ON c.id=cm."companyId" WHERE c.name = ANY($1::varchar[])) AS memberships,
      (SELECT COUNT(*)::int FROM jobs j JOIN companies c ON c.id=j."companyId" WHERE c.name = ANY($1::varchar[]) AND j.status='PUBLISHED' AND j."publishedAt" <= now() AND j."expiresAt" > now()) AS "activeJobs",
      (SELECT COUNT(*)::int FROM worker_profiles p JOIN users u ON u.id=p."userId" WHERE u.email=ANY($3::varchar[])) AS profiles,
      (SELECT COUNT(*)::int FROM worker_machine_skills s JOIN worker_profiles p ON p.id=s."workerProfileId" JOIN users u ON u.id=p."userId" WHERE u.email=ANY($3::varchar[])) AS skills,
      (SELECT COUNT(*)::int FROM users WHERE (email=ANY($2::varchar[]) OR email=ANY($3::varchar[])) AND ("isBanned" OR NOT "isEmailVerified" OR "avatarURL" IS NOT NULL OR "avatarPublicId" IS NOT NULL OR "hashedVerifyEmailToken" IS NOT NULL OR "verifyEmailTokenExpiresAt" IS NOT NULL OR "hashedResetPasswordToken" IS NOT NULL OR "resetPasswordExpiresAt" IS NOT NULL OR "hashedInviteToken" IS NOT NULL OR "inviteTokenExpiresAt" IS NOT NULL OR "hashedRefreshToken" IS NOT NULL)) AS "invalidUsers",
      (SELECT COUNT(*)::int FROM users WHERE (email=ANY($2::varchar[]) AND "userType" <> 'EMPLOYER') OR (email=ANY($3::varchar[]) AND "userType" <> 'CANDIDATE')) AS "invalidUserTypes",
      (SELECT COUNT(*)::int FROM subscriptions s JOIN companies c ON c.id=s."companyId" WHERE c.name = ANY($1::varchar[])) AS subscriptions,
      (SELECT COUNT(*)::int FROM job_posting_usages u JOIN companies c ON c.id=u."companyId" WHERE c.name = ANY($1::varchar[])) AS "usageRows",
      (SELECT COUNT(*)::int FROM job_applications a JOIN jobs j ON j.id=a."jobId" JOIN companies c ON c.id=j."companyId" WHERE c.name=ANY($1::varchar[])) AS applications,
      (SELECT COUNT(*)::int FROM saved_jobs s JOIN jobs j ON j.id=s."jobId" JOIN companies c ON c.id=j."companyId" WHERE c.name=ANY($1::varchar[])) AS "savedJobs",
      (SELECT COUNT(*)::int FROM jobs j JOIN companies c ON c.id=j."companyId" JOIN users a ON a.id=j."authorId" JOIN machines m ON m.id=j."machineId" JOIN machine_categories mc ON mc.id=j."machineCategoryId" WHERE c.name = ANY($1::varchar[]) AND (j."updatedAt" < j."createdAt" OR j."publishedAt" < j."createdAt" OR j."expiresAt" <= j."publishedAt" OR j."createdAt" < c."createdAt" OR j."createdAt" < a."createdAt" OR j."createdAt" < m."createdAt" OR j."createdAt" < mc."createdAt")) AS "invalidJobDates",
      (SELECT COUNT(*)::int FROM jobs j JOIN companies c ON c.id=j."companyId" WHERE c.name=ANY($1::varchar[]) AND j."expiresAt" <> j."publishedAt" + interval '3 years') AS "invalidExpiration",
      (SELECT COUNT(*)::int FROM jobs j JOIN companies c ON c.id=j."companyId" JOIN machines m ON m.id=j."machineId" WHERE c.name=ANY($1::varchar[]) AND m."categoryId" <> j."machineCategoryId") AS "mismatchedMachines",
      (SELECT COUNT(*)::int FROM companies c WHERE c.name=ANY($1::varchar[]) AND (c."logoUrl" IS NOT NULL OR c."logoPublicId" IS NOT NULL OR c."coverUrl" IS NOT NULL OR c."coverPublicId" IS NOT NULL OR c."paymentCustomerId" IS NOT NULL)) AS "excludedCompanyFields",
      (SELECT COUNT(*)::int FROM jobs j JOIN companies c ON c.id=j."companyId" WHERE c.name=ANY($1::varchar[]) AND j."createdAt" < '2026-07-01T00:00:00Z'::timestamptz OR c.name=ANY($1::varchar[]) AND j."createdAt" > '2026-12-08T23:59:59.999Z'::timestamptz) AS "outOfRangeJobs",
      (SELECT COUNT(*)::int FROM worker_profiles p JOIN users u ON u.id=p."userId" WHERE u.email=ANY($3::varchar[]) AND p."createdAt" < u."createdAt") AS "profileBeforeUser"`,
    [companyNames, employerEmails, candidateEmails],
  )) as Array<Record<string, number>>;
  const result = results[0];
  const expectedMachines = machineCatalog.reduce(
    (count, category) => count + category.machines.length,
    0,
  );
  const catalogRows = (await queryRunner.query(
    `SELECT (SELECT COUNT(*)::int FROM machine_categories WHERE "nameEn"=ANY($1::varchar[])) AS categories,
            (SELECT COUNT(*)::int FROM machines WHERE "nameEn"=ANY($2::varchar[])) AS machines`,
    [
      machineCatalog.map((category) => category.nameEn),
      machineCatalog.flatMap((category) =>
        category.machines.map((machine) => machine.nameEn),
      ),
    ],
  )) as Array<{ categories: number; machines: number }>;
  const categoryCounts = (await queryRunner.query(
    `SELECT cm.role, COUNT(*)::int AS count FROM company_members cm JOIN companies c ON c.id=cm."companyId" WHERE c.name=ANY($1::varchar[]) AND cm.status='ACTIVE' GROUP BY cm.role`,
    [companies.map((company) => company.name)],
  )) as Array<{ role: string; count: number }>;
  const expectedRoles: Record<string, number> = {
    ADMIN: 10,
    HIRING_MANAGER: 10,
    STAFF: 10,
  };
  for (const row of categoryCounts) {
    if (expectedRoles[row.role] !== Number(row.count))
      throw new Error(
        `Expected ${expectedRoles[row.role] ?? 0} active ${row.role} memberships; found ${row.count}.`,
      );
    delete expectedRoles[row.role];
  }
  if (Object.keys(expectedRoles).length > 0)
    throw new Error('A required employer membership role is missing.');
  const counts = {
    employers: Number(result.employers),
    candidates: Number(result.candidates),
    companies: Number(result.companies),
    memberships: Number(result.memberships),
    jobs: Number(result.activeJobs),
    profiles: Number(result.profiles),
    skills: Number(result.skills),
    categories: Number(catalogRows[0].categories),
    machines: Number(catalogRows[0].machines),
  };
  const expected = {
    employers: 30,
    candidates: 50,
    companies: 10,
    memberships: 30,
    jobs: 150,
    profiles: 50,
    skills: 200,
    categories: machineCatalog.length,
    machines: expectedMachines,
  };
  for (const [key, value] of Object.entries(expected)) {
    if (counts[key as keyof typeof counts] !== value)
      throw new Error(
        `Validation failed for ${key}: expected ${value}, found ${counts[key as keyof typeof counts]}.`,
      );
  }
  if (
    Number(result.invalidUsers) ||
    Number(result.invalidUserTypes) ||
    Number(result.subscriptions) ||
    Number(result.usageRows) ||
    Number(result.applications) ||
    Number(result.savedJobs) ||
    Number(result.invalidJobDates) ||
    Number(result.invalidExpiration) ||
    Number(result.mismatchedMachines) ||
    Number(result.excludedCompanyFields) ||
    Number(result.outOfRangeJobs) ||
    Number(result.profileBeforeUser)
  ) {
    throw new Error(
      'Validation found an unexpected account field, excluded record, chronology, or machine relationship.',
    );
  }
  const perCompanyJobs = (await queryRunner.query(
    `SELECT c.name, COUNT(j.id)::int AS count FROM companies c LEFT JOIN jobs j ON j."companyId"=c.id WHERE c.name=ANY($1::varchar[]) GROUP BY c.id,c.name`,
    [companies.map((company) => company.name)],
  )) as Array<{ name: string; count: number }>;
  if (
    perCompanyJobs.length !== 10 ||
    perCompanyJobs.some((row) => Number(row.count) !== 15)
  ) {
    throw new Error('Every seeded company must have exactly 15 jobs.');
  }
  const perCompanyMembers = (await queryRunner.query(
    `SELECT c.name, COUNT(cm.id)::int AS count,
       COUNT(cm.id) FILTER (WHERE cm.role='ADMIN')::int AS admins,
       COUNT(cm.id) FILTER (WHERE cm.role='HIRING_MANAGER')::int AS managers,
       COUNT(cm.id) FILTER (WHERE cm.role='STAFF')::int AS staff
     FROM companies c LEFT JOIN company_members cm ON cm."companyId"=c.id AND cm.status='ACTIVE' WHERE c.name=ANY($1::varchar[]) GROUP BY c.id,c.name`,
    [companies.map((company) => company.name)],
  )) as Array<{
    name: string;
    count: number;
    admins: number;
    managers: number;
    staff: number;
  }>;
  if (
    perCompanyMembers.length !== 10 ||
    perCompanyMembers.some(
      (row) =>
        Number(row.count) !== 3 ||
        Number(row.admins) !== 1 ||
        Number(row.managers) !== 1 ||
        Number(row.staff) !== 1,
    )
  ) {
    throw new Error(
      'Every seeded company must have exactly three active members.',
    );
  }
  const userEmails = [...employerEmails, ...candidateEmails];
  const hashes = (await queryRunner.query(
    `SELECT "passwordHash" FROM users WHERE email=ANY($1::varchar[])`,
    [userEmails],
  )) as Array<{ passwordHash: string }>;
  if (hashes.length !== 80)
    throw new Error('Could not validate all 80 password hashes.');
  for (const row of hashes) {
    if (!(await bcrypt.compare(password, row.passwordHash)))
      throw new Error(
        'At least one seeded password hash does not match the requested initial password.',
      );
  }
  const orphanRows = (await queryRunner.query(
    `SELECT (SELECT COUNT(*)::int FROM jobs j LEFT JOIN companies c ON c.id=j."companyId" LEFT JOIN users u ON u.id=j."authorId" LEFT JOIN machines m ON m.id=j."machineId" LEFT JOIN machine_categories mc ON mc.id=j."machineCategoryId" WHERE c.id IS NULL OR u.id IS NULL OR m.id IS NULL OR mc.id IS NULL) AS jobs,
            (SELECT COUNT(*)::int FROM worker_profiles p LEFT JOIN users u ON u.id=p."userId" WHERE u.id IS NULL) AS profiles,
            (SELECT COUNT(*)::int FROM worker_machine_skills s LEFT JOIN worker_profiles p ON p.id=s."workerProfileId" LEFT JOIN machines m ON m.id=s."machineId" WHERE p.id IS NULL OR m.id IS NULL) AS skills`,
  )) as Array<{ jobs: number; profiles: number; skills: number }>;
  if (
    Number(orphanRows[0].jobs) ||
    Number(orphanRows[0].profiles) ||
    Number(orphanRows[0].skills)
  ) {
    throw new Error('Validation found orphaned records.');
  }
}

async function main(): Promise<void> {
  const options: SeedOptions = parseSeedOptions(process.argv.slice(2));
  loadSeedEnvironment(options);
  validateSeedDefinitions();
  const password = process.env[PASSWORD_ENV];
  if (!password)
    throw new Error(
      `${PASSWORD_ENV} must be set; the seed never logs or stores plaintext passwords.`,
    );
  const source = makeSeedDataSource(seedEntities, options);
  await source.initialize();
  const queryRunner = source.createQueryRunner();
  await queryRunner.connect();
  try {
    const identity = await verifySeedTarget(queryRunner, source, options);
    await queryRunner.startTransaction();
    try {
      const existingState = await findExistingSeedState(queryRunner);
      if (existingState === 'complete') {
        await validateInsertedData(queryRunner, password);
        await queryRunner.rollbackTransaction();
        console.log(
          `Demo data already complete and valid; no changes made. target=${options.production ? 'production' : 'development'} database=${identity.database} schema=${identity.schema}`,
        );
        return;
      }
      const random = new SeedRandom(20261208);
      const catalog = await insertCatalog(queryRunner, random);
      const employerResult = await insertEmployersAndCompanies(
        queryRunner,
        random,
        catalog.machines,
        password,
      );
      const candidateResult = await insertWorkerProfiles(
        queryRunner,
        catalog.machines,
        random,
        password,
      );
      await validateInsertedData(queryRunner, password);
      if (options.dryRun) {
        await queryRunner.rollbackTransaction();
        console.log(
          `Dry run valid; transaction rolled back. target=${options.production ? 'production' : 'development'} database=${identity.database} schema=${identity.schema} companies=10 employers=${employerResult.employers} candidates=${candidateResult.profiles} memberships=${employerResult.memberships} jobs=${employerResult.jobs} categories=${catalog.categories.size} machines=${catalog.machines.size} skills=${candidateResult.skills}`,
        );
      } else {
        await queryRunner.commitTransaction();
        console.log(
          `Demo data committed. target=${options.production ? 'production' : 'development'} database=${identity.database} schema=${identity.schema} companies=10 employers=${employerResult.employers} candidates=${candidateResult.profiles} memberships=${employerResult.memberships} jobs=${employerResult.jobs} categories=${catalog.categories.size} machines=${catalog.machines.size} skills=${candidateResult.skills}`,
        );
        console.log(
          'Quota notice: each new company falls back to Free limits (1 member, 1 active job, 1 posting/month); seeded records intentionally exceed those limits for MVP demonstration data. No subscription or usage rows were created.',
        );
      }
    } catch (error) {
      if (queryRunner.isTransactionActive)
        await queryRunner.rollbackTransaction();
      throw error;
    }
  } finally {
    await queryRunner.release();
    await source.destroy();
  }
}

main().catch((error: unknown) => {
  const message =
    error instanceof Error ? error.message : 'Demo data seed failed.';
  console.error(message);
  process.exitCode = 1;
});
