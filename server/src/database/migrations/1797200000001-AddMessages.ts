import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMessages1797200000001 implements MigrationInterface {
  name = 'AddMessages1797200000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."message_conversations_kind_enum" AS ENUM ('DIRECT', 'COMPANY')`,
    );
    await queryRunner.query(`CREATE TABLE "message_conversations" (
      "id" uuid NOT NULL DEFAULT uuidv7(), "kind" "public"."message_conversations_kind_enum" NOT NULL,
      "participantLowId" uuid, "participantHighId" uuid, "companyId" uuid, "candidateId" uuid,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(), "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
      CONSTRAINT "PK_message_conversations" PRIMARY KEY ("id"),
      CONSTRAINT "UQ_message_conversation_pair" UNIQUE ("participantLowId", "participantHighId"),
      CONSTRAINT "UQ_message_company_candidate" UNIQUE ("companyId", "candidateId"),
      CONSTRAINT "CHK_message_conversation_shape" CHECK (("kind" = 'DIRECT' AND "participantLowId" IS NOT NULL AND "participantHighId" IS NOT NULL AND "companyId" IS NULL AND "candidateId" IS NULL) OR ("kind" = 'COMPANY' AND "participantLowId" IS NULL AND "participantHighId" IS NULL AND "companyId" IS NOT NULL AND "candidateId" IS NOT NULL)),
      CONSTRAINT "CHK_message_conversation_direct_order" CHECK ("participantLowId" IS NULL OR "participantLowId" < "participantHighId"),
      CONSTRAINT "FK_message_conversation_low_user" FOREIGN KEY ("participantLowId") REFERENCES "users"("id") ON DELETE CASCADE,
      CONSTRAINT "FK_message_conversation_high_user" FOREIGN KEY ("participantHighId") REFERENCES "users"("id") ON DELETE CASCADE,
      CONSTRAINT "FK_message_conversation_company" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE,
      CONSTRAINT "FK_message_conversation_candidate" FOREIGN KEY ("candidateId") REFERENCES "users"("id") ON DELETE CASCADE
    )`);
    await queryRunner.query(
      `CREATE INDEX "idx_message_conversation_low" ON "message_conversations" ("participantLowId", "updatedAt")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_message_conversation_high" ON "message_conversations" ("participantHighId", "updatedAt")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_message_company_updated" ON "message_conversations" ("companyId", "updatedAt")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_message_candidate_updated" ON "message_conversations" ("candidateId", "updatedAt")`,
    );
    await queryRunner.query(`CREATE TABLE "messages" (
      "id" uuid NOT NULL DEFAULT uuidv7(), "conversationId" uuid NOT NULL, "senderId" uuid NOT NULL,
      "body" text NOT NULL, "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(), CONSTRAINT "PK_messages" PRIMARY KEY ("id"),
      CONSTRAINT "FK_messages_conversation" FOREIGN KEY ("conversationId") REFERENCES "message_conversations"("id") ON DELETE CASCADE,
      CONSTRAINT "FK_messages_sender" FOREIGN KEY ("senderId") REFERENCES "users"("id") ON DELETE CASCADE
    )`);
    await queryRunner.query(
      `CREATE INDEX "idx_messages_conversation_created" ON "messages" ("conversationId", "createdAt")`,
    );
    await queryRunner.query(`CREATE TABLE "message_read_states" (
      "conversationId" uuid NOT NULL, "userId" uuid NOT NULL, "lastReadAt" TIMESTAMPTZ NOT NULL,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(), CONSTRAINT "PK_message_read_states" PRIMARY KEY ("conversationId", "userId"),
      CONSTRAINT "FK_message_read_states_conversation" FOREIGN KEY ("conversationId") REFERENCES "message_conversations"("id") ON DELETE CASCADE,
      CONSTRAINT "FK_message_read_states_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
    )`);
    await queryRunner.query(
      `CREATE INDEX "idx_message_read_states_user" ON "message_read_states" ("userId", "conversationId")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "message_read_states"`);
    await queryRunner.query(`DROP TABLE "messages"`);
    await queryRunner.query(`DROP TABLE "message_conversations"`);
    await queryRunner.query(
      `DROP TYPE "public"."message_conversations_kind_enum"`,
    );
  }
}
