import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMaintenanceState1797033600001 implements MigrationInterface {
  name = 'AddMaintenanceState1797033600001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "maintenance_state" ("key" character varying(64) NOT NULL, "lastSuccessfulScheduledAt" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_maintenance_state_key" PRIMARY KEY ("key"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "maintenance_state"`);
  }
}
