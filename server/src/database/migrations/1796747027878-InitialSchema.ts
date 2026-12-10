import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1796747027878 implements MigrationInterface {
  // PostgreSQL 18 native UUIDv7 defaults; existing UUIDv4 values remain valid.
  name = 'InitialSchema1796747027878';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
    await queryRunner.query(
      `CREATE TABLE "companies" ("id" uuid NOT NULL DEFAULT uuidv7(), "name" character varying NOT NULL, "logoUrl" character varying, "logoPublicId" character varying, "coverUrl" character varying, "coverPublicId" character varying, "description" text, "country" character varying, "city" character varying, "address" character varying, "email" character varying, "phone" character varying, "specialties" character varying array, "website" character varying, "foundedYear" integer, "size" character varying, "industry" character varying, "paymentCustomerId" character varying, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_fb9acb553266dd6483cfd33d06a" UNIQUE ("paymentCustomerId"), CONSTRAINT "PK_d4bc3e82a314fa9e29f652c2c22" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_companies_industry" ON "companies"  ("industry") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_companies_created_at" ON "companies"  ("createdAt") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_companies_location" ON "companies"  ("country", "city") `,
    );
    await queryRunner.query(
      `CREATE TABLE "machine_categories" ("id" uuid NOT NULL DEFAULT uuidv7(), "nameEn" character varying(100) NOT NULL, "nameAr" character varying(100) NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_8ab0803abf8741d4651e6bfeaaa" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_machine_categories_CreatedAt" ON "machine_categories"  ("createdAt") `,
    );
    await queryRunner.query(
      `CREATE TABLE "machines" ("id" uuid NOT NULL DEFAULT uuidv7(), "nameEn" character varying(100) NOT NULL, "nameAr" character varying(100) NOT NULL, "categoryId" uuid NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_7b0817c674bb984650c5274e713" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "machine_category_id_idx" ON "machines"  ("categoryId") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."worker_machine_skills_experiencelevel_enum" AS ENUM('ENTRY_LEVEL', 'SKILLED', 'SENIOR', 'EXPERT')`,
    );
    await queryRunner.query(
      `CREATE TABLE "worker_machine_skills" ("id" uuid NOT NULL DEFAULT uuidv7(), "workerProfileId" uuid NOT NULL, "machineId" uuid NOT NULL, "experienceLevel" "public"."worker_machine_skills_experiencelevel_enum" NOT NULL, "yearsOfExperience" integer NOT NULL, CONSTRAINT "unique_worker_machine_idx" UNIQUE ("workerProfileId", "machineId"), CONSTRAINT "PK_60c27f064aa1cf5f17653df3035" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "skill_worker_profile_id_idx" ON "worker_machine_skills"  ("workerProfileId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "skill_machine_id_idx" ON "worker_machine_skills"  ("machineId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "skill_experience_level_idx" ON "worker_machine_skills"  ("experienceLevel") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."worker_profiles_educationlevel_enum" AS ENUM('HIGH_SCHOOL', 'VOCATIONAL', 'ASSOCIATE', 'BACHELOR', 'OTHER')`,
    );
    await queryRunner.query(
      `CREATE TABLE "worker_profiles" ("id" uuid NOT NULL DEFAULT uuidv7(), "userId" uuid NOT NULL, "title" character varying(255) NOT NULL, "lastCompany" character varying(255), "bio" text, "country" character varying(100) NOT NULL, "city" character varying(100) NOT NULL, "educationLevel" "public"."worker_profiles_educationlevel_enum", "educationDetails" character varying(200), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "REL_cfd44b87cffe592d428ab20eda" UNIQUE ("userId"), CONSTRAINT "PK_400f6f30c94f164ebfc054c8c61" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "worker_profile_user_id_idx" ON "worker_profiles"  ("userId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "worker_profile_title_idx" ON "worker_profiles"  ("title") `,
    );
    await queryRunner.query(
      `CREATE INDEX "worker_profile_country_idx" ON "worker_profiles"  ("country") `,
    );
    await queryRunner.query(
      `CREATE INDEX "worker_profile_city_idx" ON "worker_profiles"  ("city") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."users_usertype_enum" AS ENUM('CANDIDATE', 'EMPLOYER', 'PLATFORM_ADMIN')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."users_gender_enum" AS ENUM('male', 'female')`,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuidv7(), "email" character varying NOT NULL, "passwordHash" character varying NOT NULL, "hashedRefreshToken" character varying, "firstName" character varying NOT NULL, "lastName" character varying NOT NULL, "userType" "public"."users_usertype_enum" NOT NULL, "dob" date, "gender" "public"."users_gender_enum", "phoneNumber" character varying, "avatarURL" character varying, "avatarPublicId" character varying, "isBanned" boolean NOT NULL DEFAULT false, "isEmailVerified" boolean NOT NULL DEFAULT false, "hashedVerifyEmailToken" character varying, "verifyEmailTokenExpiresAt" TIMESTAMP WITH TIME ZONE, "hashedResetPasswordToken" character varying, "resetPasswordExpiresAt" TIMESTAMP WITH TIME ZONE, "hashedInviteToken" character varying, "inviteTokenExpiresAt" TIMESTAMP WITH TIME ZONE, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_users_email" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_users_first_name" ON "users"  ("firstName") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_users_last_name" ON "users"  ("lastName") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_users_user_type" ON "users"  ("userType") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_users_is_banned" ON "users"  ("isBanned") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_users_created_at" ON "users"  ("createdAt") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."company_members_role_enum" AS ENUM('ADMIN', 'HIRING_MANAGER', 'STAFF')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."company_members_status_enum" AS ENUM('PENDING', 'ACTIVE', 'SUSPENDED', 'DEACTIVATED')`,
    );
    await queryRunner.query(
      `CREATE TABLE "company_members" ("id" uuid NOT NULL DEFAULT uuidv7(), "userId" uuid NOT NULL, "companyId" uuid NOT NULL, "role" "public"."company_members_role_enum" NOT NULL DEFAULT 'STAFF', "joinedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "status" "public"."company_members_status_enum" NOT NULL DEFAULT 'ACTIVE', "deactivationReason" character varying, "deactivatedAt" TIMESTAMP WITH TIME ZONE, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_company_members_user" UNIQUE ("userId"), CONSTRAINT "PK_b159163d9222448886158bc5385" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_940f8c71e07c69b095c9859d71" ON "company_members"  ("createdAt") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."jobs_status_enum" AS ENUM('DRAFT', 'PUBLISHED', 'CLOSED')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."jobs_experiencelevel_enum" AS ENUM('ENTRY_LEVEL', 'SKILLED', 'SENIOR', 'EXPERT')`,
    );
    await queryRunner.query(
      `CREATE TABLE "jobs" ("id" uuid NOT NULL DEFAULT uuidv7(), "companyId" uuid NOT NULL, "authorId" uuid, "title" character varying(255) NOT NULL, "description" text NOT NULL, "status" "public"."jobs_status_enum" NOT NULL DEFAULT 'DRAFT', "jobType" character varying NOT NULL DEFAULT 'FULL_TIME', "machineCategoryId" uuid NOT NULL, "machineId" uuid NOT NULL, "experienceLevel" "public"."jobs_experiencelevel_enum" NOT NULL, "yearsOfExperience" integer, "requirements" text array, "country" character varying(100) NOT NULL, "city" character varying(100) NOT NULL, "salaryRange" character varying, "salaryCurrency" character varying, "publishedAt" TIMESTAMP WITH TIME ZONE, "expiresAt" TIMESTAMP WITH TIME ZONE, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_cf0a6c42b72fcc7f7c237def345" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "job_type_idx" ON "jobs"  ("jobType") `,
    );
    await queryRunner.query(
      `CREATE INDEX "job_machine_category_id_idx" ON "jobs"  ("machineCategoryId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "job_machine_id_idx" ON "jobs"  ("machineId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "job_experience_level_idx" ON "jobs"  ("experienceLevel") `,
    );
    await queryRunner.query(
      `CREATE INDEX "job_company_created_at_idx" ON "jobs"  ("companyId", "createdAt") `,
    );
    await queryRunner.query(
      `CREATE INDEX "job_status_created_at_idx" ON "jobs"  ("status", "createdAt") `,
    );
    await queryRunner.query(
      `CREATE INDEX "job_location_idx" ON "jobs"  ("country", "city") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."job_applications_status_enum" AS ENUM('PENDING', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'OFFERED', 'OFFER_ACCEPTED', 'OFFER_DECLINED', 'REJECTED', 'WITHDRAWN')`,
    );
    await queryRunner.query(
      `CREATE TABLE "job_applications" ("id" uuid NOT NULL DEFAULT uuidv7(), "jobId" uuid NOT NULL, "workerProfileId" uuid NOT NULL, "status" "public"."job_applications_status_enum" NOT NULL DEFAULT 'PENDING', "coverLetter" text, "isArchived" boolean NOT NULL DEFAULT false, "isStarred" boolean NOT NULL DEFAULT false, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_c56a5e86707d0f0df18fa111280" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_073820e5bdca7e89673ca1872a" ON "job_applications"  ("jobId", "workerProfileId") `,
    );
    await queryRunner.query(
      `CREATE TABLE "job_posting_usages" ("id" uuid NOT NULL DEFAULT uuidv7(), "companyId" uuid NOT NULL, "jobId" uuid, "publishedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_job_posting_usages_id" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_job_posting_usage_company_period" ON "job_posting_usages"  ("companyId", "publishedAt") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."processed_webhooks_provider_enum" AS ENUM('stripe')`,
    );
    await queryRunner.query(
      `CREATE TABLE "processed_webhooks" ("id" uuid NOT NULL DEFAULT uuidv7(), "provider" "public"."processed_webhooks_provider_enum" NOT NULL, "eventId" character varying NOT NULL, "type" character varying NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_424a5b387ca6f55edb0238218ec" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_UNIQUE_PROCESSED_WEBHOOK" ON "processed_webhooks"  ("provider", "eventId") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."subscriptions_planid_enum" AS ENUM('free-monthly', 'free-yearly', 'starter-monthly', 'starter-yearly', 'professional-monthly', 'professional-yearly', 'enterprise-monthly', 'enterprise-yearly')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."subscriptions_status_enum" AS ENUM('ACTIVE', 'CANCELLED', 'EXPIRED', 'PAST_DUE', 'UNPAID')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."subscriptions_scheduledplanid_enum" AS ENUM('free-monthly', 'free-yearly', 'starter-monthly', 'starter-yearly', 'professional-monthly', 'professional-yearly', 'enterprise-monthly', 'enterprise-yearly')`,
    );
    await queryRunner.query(
      `CREATE TABLE "subscriptions" ("id" uuid NOT NULL DEFAULT uuidv7(), "companyId" uuid NOT NULL, "provider" character varying, "providerSubId" character varying, "planId" "public"."subscriptions_planid_enum" NOT NULL, "amount" integer NOT NULL DEFAULT '0', "currency" character varying(10) NOT NULL DEFAULT 'EGP', "billingInterval" character varying(20) NOT NULL DEFAULT 'month', "providerPriceId" character varying, "status" "public"."subscriptions_status_enum" NOT NULL DEFAULT 'ACTIVE', "currentPeriodStart" TIMESTAMP WITH TIME ZONE NOT NULL, "currentPeriodEnd" TIMESTAMP WITH TIME ZONE NOT NULL, "cancelAtPeriodEnd" boolean NOT NULL DEFAULT false, "scheduledPlanId" "public"."subscriptions_scheduledplanid_enum", "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_fc92d536d845e2109281915503c" UNIQUE ("providerSubId"), CONSTRAINT "PK_a87248d73155605cf782be9ee5e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_UNIQUE_ACTIVE_OR_PAST_DUE_SUBSCRIPTION" ON "subscriptions"  ("companyId") WHERE status IN ('ACTIVE', 'PAST_DUE')`,
    );
    await queryRunner.query(
      `CREATE TABLE "saved_jobs" ("id" uuid NOT NULL DEFAULT uuidv7(), "userId" uuid NOT NULL, "jobId" uuid NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_1e106c66fc89f96addc57f71fb0" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_967c8518b354a1d8173eec4080" ON "saved_jobs"  ("userId", "jobId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "machines" ADD CONSTRAINT "FK_machines_category" FOREIGN KEY ("categoryId") REFERENCES "machine_categories"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "worker_machine_skills" ADD CONSTRAINT "FK_b399060548fa7d4419648361ec2" FOREIGN KEY ("workerProfileId") REFERENCES "worker_profiles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "worker_machine_skills" ADD CONSTRAINT "FK_0ae6100c20ce43de67b74402c85" FOREIGN KEY ("machineId") REFERENCES "machines"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "worker_profiles" ADD CONSTRAINT "FK_cfd44b87cffe592d428ab20edad" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "company_members" ADD CONSTRAINT "FK_b90cba2c7d2186fa520ee5e39a9" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "company_members" ADD CONSTRAINT "FK_ee30e433648d2a45dfd38cfb366" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "jobs" ADD CONSTRAINT "FK_6ce4483dc65ed9d2e171269d801" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "jobs" ADD CONSTRAINT "FK_acfd4e5240831093d6b16b0519c" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "jobs" ADD CONSTRAINT "FK_jobs_category" FOREIGN KEY ("machineCategoryId") REFERENCES "machine_categories"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "jobs" ADD CONSTRAINT "FK_jobs_machine" FOREIGN KEY ("machineId") REFERENCES "machines"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" ADD CONSTRAINT "FK_800dbac1b41b16b232fbf42f100" FOREIGN KEY ("jobId") REFERENCES "jobs"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" ADD CONSTRAINT "FK_184eca75de90637d53b9b41348c" FOREIGN KEY ("workerProfileId") REFERENCES "worker_profiles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_posting_usages" ADD CONSTRAINT "FK_ee587e29be717f98c2f54865736" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_posting_usages" ADD CONSTRAINT "FK_c14b2551c9d66b1f1cfcd3a5f5a" FOREIGN KEY ("jobId") REFERENCES "jobs"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "subscriptions" ADD CONSTRAINT "FK_ea19a7bd47edc90d4f1f6f6f312" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "saved_jobs" ADD CONSTRAINT "FK_d881f4ad49b0839b3f14b67e6d7" FOREIGN KEY ("jobId") REFERENCES "jobs"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "saved_jobs" ADD CONSTRAINT "FK_07d13bb446cd7fc577209d65265" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "saved_jobs" DROP CONSTRAINT "FK_07d13bb446cd7fc577209d65265"`,
    );
    await queryRunner.query(
      `ALTER TABLE "saved_jobs" DROP CONSTRAINT "FK_d881f4ad49b0839b3f14b67e6d7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_ea19a7bd47edc90d4f1f6f6f312"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_posting_usages" DROP CONSTRAINT "FK_c14b2551c9d66b1f1cfcd3a5f5a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_posting_usages" DROP CONSTRAINT "FK_ee587e29be717f98c2f54865736"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" DROP CONSTRAINT "FK_184eca75de90637d53b9b41348c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" DROP CONSTRAINT "FK_800dbac1b41b16b232fbf42f100"`,
    );
    await queryRunner.query(
      `ALTER TABLE "jobs" DROP CONSTRAINT "FK_jobs_machine"`,
    );
    await queryRunner.query(
      `ALTER TABLE "jobs" DROP CONSTRAINT "FK_jobs_category"`,
    );
    await queryRunner.query(
      `ALTER TABLE "jobs" DROP CONSTRAINT "FK_acfd4e5240831093d6b16b0519c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "jobs" DROP CONSTRAINT "FK_6ce4483dc65ed9d2e171269d801"`,
    );
    await queryRunner.query(
      `ALTER TABLE "company_members" DROP CONSTRAINT "FK_ee30e433648d2a45dfd38cfb366"`,
    );
    await queryRunner.query(
      `ALTER TABLE "company_members" DROP CONSTRAINT "FK_b90cba2c7d2186fa520ee5e39a9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "worker_profiles" DROP CONSTRAINT "FK_cfd44b87cffe592d428ab20edad"`,
    );
    await queryRunner.query(
      `ALTER TABLE "worker_machine_skills" DROP CONSTRAINT "FK_0ae6100c20ce43de67b74402c85"`,
    );
    await queryRunner.query(
      `ALTER TABLE "worker_machine_skills" DROP CONSTRAINT "FK_b399060548fa7d4419648361ec2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "machines" DROP CONSTRAINT "FK_machines_category"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_967c8518b354a1d8173eec4080"`,
    );
    await queryRunner.query(`DROP TABLE "saved_jobs"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_UNIQUE_ACTIVE_OR_PAST_DUE_SUBSCRIPTION"`,
    );
    await queryRunner.query(`DROP TABLE "subscriptions"`);
    await queryRunner.query(
      `DROP TYPE "public"."subscriptions_scheduledplanid_enum"`,
    );
    await queryRunner.query(`DROP TYPE "public"."subscriptions_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."subscriptions_planid_enum"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_UNIQUE_PROCESSED_WEBHOOK"`,
    );
    await queryRunner.query(`DROP TABLE "processed_webhooks"`);
    await queryRunner.query(
      `DROP TYPE "public"."processed_webhooks_provider_enum"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_job_posting_usage_company_period"`,
    );
    await queryRunner.query(`DROP TABLE "job_posting_usages"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_073820e5bdca7e89673ca1872a"`,
    );
    await queryRunner.query(`DROP TABLE "job_applications"`);
    await queryRunner.query(
      `DROP TYPE "public"."job_applications_status_enum"`,
    );
    await queryRunner.query(`DROP INDEX "public"."job_location_idx"`);
    await queryRunner.query(`DROP INDEX "public"."job_status_created_at_idx"`);
    await queryRunner.query(`DROP INDEX "public"."job_company_created_at_idx"`);
    await queryRunner.query(`DROP INDEX "public"."job_experience_level_idx"`);
    await queryRunner.query(`DROP INDEX "public"."job_machine_id_idx"`);
    await queryRunner.query(
      `DROP INDEX "public"."job_machine_category_id_idx"`,
    );
    await queryRunner.query(`DROP INDEX "public"."job_type_idx"`);
    await queryRunner.query(`DROP TABLE "jobs"`);
    await queryRunner.query(`DROP TYPE "public"."jobs_experiencelevel_enum"`);
    await queryRunner.query(`DROP TYPE "public"."jobs_status_enum"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_940f8c71e07c69b095c9859d71"`,
    );
    await queryRunner.query(`DROP TABLE "company_members"`);
    await queryRunner.query(`DROP TYPE "public"."company_members_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."company_members_role_enum"`);
    await queryRunner.query(`DROP INDEX "public"."idx_users_created_at"`);
    await queryRunner.query(`DROP INDEX "public"."idx_users_is_banned"`);
    await queryRunner.query(`DROP INDEX "public"."idx_users_user_type"`);
    await queryRunner.query(`DROP INDEX "public"."idx_users_last_name"`);
    await queryRunner.query(`DROP INDEX "public"."idx_users_first_name"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "public"."users_gender_enum"`);
    await queryRunner.query(`DROP TYPE "public"."users_usertype_enum"`);
    await queryRunner.query(`DROP INDEX "public"."worker_profile_city_idx"`);
    await queryRunner.query(`DROP INDEX "public"."worker_profile_country_idx"`);
    await queryRunner.query(`DROP INDEX "public"."worker_profile_title_idx"`);
    await queryRunner.query(`DROP INDEX "public"."worker_profile_user_id_idx"`);
    await queryRunner.query(`DROP TABLE "worker_profiles"`);
    await queryRunner.query(
      `DROP TYPE "public"."worker_profiles_educationlevel_enum"`,
    );
    await queryRunner.query(`DROP INDEX "public"."skill_experience_level_idx"`);
    await queryRunner.query(`DROP INDEX "public"."skill_machine_id_idx"`);
    await queryRunner.query(
      `DROP INDEX "public"."skill_worker_profile_id_idx"`,
    );
    await queryRunner.query(`DROP TABLE "worker_machine_skills"`);
    await queryRunner.query(
      `DROP TYPE "public"."worker_machine_skills_experiencelevel_enum"`,
    );
    await queryRunner.query(`DROP INDEX "public"."machine_category_id_idx"`);
    await queryRunner.query(`DROP TABLE "machines"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_machine_categories_CreatedAt"`,
    );
    await queryRunner.query(`DROP TABLE "machine_categories"`);
    await queryRunner.query(`DROP INDEX "public"."idx_companies_location"`);
    await queryRunner.query(`DROP INDEX "public"."idx_companies_created_at"`);
    await queryRunner.query(`DROP INDEX "public"."idx_companies_industry"`);
    await queryRunner.query(`DROP TABLE "companies"`);
  }
}
