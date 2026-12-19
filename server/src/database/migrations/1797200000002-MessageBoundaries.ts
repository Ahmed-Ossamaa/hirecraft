import { MigrationInterface, QueryRunner } from 'typeorm';

const activityIndexes = [
  ['idx_message_conversation_low', 'participantLowId'],
  ['idx_message_conversation_high', 'participantHighId'],
  ['idx_message_company_updated', 'companyId'],
  ['idx_message_candidate_updated', 'candidateId'],
] as const;

export class MessageBoundaries1797200000002 implements MigrationInterface {
  name = 'MessageBoundaries1797200000002';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE message_read_states ADD COLUMN "lastReadMessageId" uuid',
    );
    await queryRunner.query(`
      WITH boundaries AS (
        SELECT rs."conversationId", rs."userId", seen.id, seen."createdAt"
        FROM message_read_states rs LEFT JOIN LATERAL (
          SELECT m.id, m."createdAt" FROM messages m
          WHERE m."conversationId" = rs."conversationId" AND m."createdAt" <= rs."lastReadAt"
          ORDER BY m."createdAt" DESC, m.id DESC LIMIT 1
        ) seen ON true
      )
      UPDATE message_read_states rs
      SET "lastReadAt" = COALESCE(b."createdAt", 'epoch'::timestamptz), "lastReadMessageId" = b.id
      FROM boundaries b WHERE rs."conversationId" = b."conversationId" AND rs."userId" = b."userId"
    `);
    await queryRunner.query(`
      UPDATE message_conversations c SET "updatedAt" = GREATEST(c."updatedAt", latest.timestamp)
      FROM (SELECT "conversationId", MAX("createdAt") AS timestamp FROM messages GROUP BY "conversationId") latest
      WHERE latest."conversationId" = c.id
    `);
    await queryRunner.query('DROP INDEX "idx_messages_conversation_created"');
    await queryRunner.query(
      'CREATE INDEX "idx_messages_conversation_created" ON messages ("conversationId", "createdAt", id)',
    );
    for (const [name, column] of activityIndexes) {
      await queryRunner.query(`DROP INDEX "${name}"`);
      await queryRunner.query(
        `CREATE INDEX "${name}" ON message_conversations ("${column}", "updatedAt", id) WHERE "${column}" IS NOT NULL`,
      );
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE message_read_states DROP COLUMN "lastReadMessageId"',
    );
    await queryRunner.query('DROP INDEX "idx_messages_conversation_created"');
    await queryRunner.query(
      'CREATE INDEX "idx_messages_conversation_created" ON messages ("conversationId", "createdAt")',
    );
    for (const [name, column] of activityIndexes) {
      await queryRunner.query(`DROP INDEX "${name}"`);
      await queryRunner.query(
        `CREATE INDEX "${name}" ON message_conversations ("${column}", "updatedAt")`,
      );
    }
  }
}
