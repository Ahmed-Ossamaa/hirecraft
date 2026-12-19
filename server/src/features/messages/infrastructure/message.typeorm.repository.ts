import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { Message } from '../domain/message.entity';
import { MessageConversationKind } from '../domain/message-conversation.entity';
import { MessageWriteRepositoryInterface } from '../domain/messages.repository';
import { MessageConversationOrmEntity } from './message-conversation.orm-entity';
import { messageTimestampSql } from './message-sql';

@Injectable()
export class MessageTypeormRepository implements MessageWriteRepositoryInterface {
  constructor(private readonly dataSource: DataSource) {}

  sendDirectMessage(senderId: string, recipientId: string, body: string) {
    const [participantLowId, participantHighId] = [
      senderId.toLowerCase(),
      recipientId.toLowerCase(),
    ].sort();
    return this.createAndSend(
      senderId.toLowerCase(),
      body,
      {
        kind: MessageConversationKind.DIRECT,
        participantLowId,
        participantHighId,
      },
      { participantLowId, participantHighId },
    );
  }

  sendCompanyMessage(
    senderId: string,
    companyId: string,
    candidateId: string,
    body: string,
  ) {
    const pair = {
      companyId: companyId.toLowerCase(),
      candidateId: candidateId.toLowerCase(),
    };
    return this.createAndSend(
      senderId.toLowerCase(),
      body,
      { kind: MessageConversationKind.COMPANY, ...pair },
      pair,
    );
  }

  private createAndSend(
    senderId: string,
    body: string,
    values: Pick<MessageConversationOrmEntity, 'kind'> &
      Partial<
        Pick<
          MessageConversationOrmEntity,
          'participantLowId' | 'participantHighId' | 'companyId' | 'candidateId'
        >
      >,
    pair:
      | { participantLowId: string; participantHighId: string }
      | { companyId: string; candidateId: string },
  ) {
    return this.dataSource.transaction(async (manager) => {
      const conversations = manager.getRepository(MessageConversationOrmEntity);
      await conversations
        .createQueryBuilder()
        .insert()
        .values(values)
        .orIgnore()
        .execute();
      // A separate READ COMMITTED statement sees a concurrent insert after its conflict wait.
      const conversation = await conversations.findOne({
        where: pair,
        select: { id: true },
      });
      if (!conversation) throw new Error('Conversation could not be created.');
      const message = await this.insertMessage(
        manager,
        conversation.id,
        senderId,
        body,
      );
      if (!message)
        throw new Error('Conversation disappeared during creation.');
      return { conversationId: conversation.id, message };
    });
  }

  sendInConversation(
    senderId: string,
    conversationId: string,
    body: string,
    lastSeenMessageId?: string,
  ): Promise<Message | null> {
    return this.dataSource.transaction(async (manager) => {
      const message = await this.insertMessage(
        manager,
        conversationId,
        senderId,
        body,
      );
      if (message && lastSeenMessageId)
        await this.advanceRead(
          manager,
          conversationId,
          senderId,
          lastSeenMessageId,
        );
      return message;
    });
  }

  markRead(
    conversationId: string,
    userId: string,
    lastSeenMessageId: string,
  ): Promise<void> {
    return this.advanceRead(
      this.dataSource.manager,
      conversationId,
      userId,
      lastSeenMessageId,
    );
  }

  private async advanceRead(
    manager: EntityManager,
    conversationId: string,
    userId: string,
    lastSeenMessageId: string,
  ) {
    const rows = await manager.query<Array<{ valid: boolean }>>(
      `
      WITH seen AS (
        SELECT id, "createdAt" FROM messages WHERE id = $3 AND "conversationId" = $1
      ), advanced AS (
        INSERT INTO message_read_states ("conversationId", "userId", "lastReadAt", "lastReadMessageId")
        SELECT $1, $2, "createdAt", id FROM seen
        ON CONFLICT ("conversationId", "userId") DO UPDATE
        SET "lastReadAt" = EXCLUDED."lastReadAt", "lastReadMessageId" = EXCLUDED."lastReadMessageId"
        WHERE (message_read_states."lastReadAt",
               COALESCE(message_read_states."lastReadMessageId", '00000000-0000-0000-0000-000000000000'::uuid))
          < (EXCLUDED."lastReadAt", EXCLUDED."lastReadMessageId")
      )
      SELECT EXISTS(SELECT 1 FROM seen) AS valid
    `,
      [conversationId, userId, lastSeenMessageId],
    );
    if (!rows[0]?.valid)
      throw new BadRequestException(
        'Last seen message must belong to this conversation.',
      );
  }

  private async insertMessage(
    manager: EntityManager,
    conversationId: string,
    senderId: string,
    body: string,
  ): Promise<Message | null> {
    // Updating first serializes timestamp allocation and commits per conversation.
    // Never pass this timestamp through an entity Date or a JavaScript clock.
    const rows = await manager.query<Message[]>(
      `
      WITH activity AS (
        UPDATE message_conversations
        SET "updatedAt" = GREATEST("updatedAt" + interval '1 microsecond', clock_timestamp())
        WHERE id = $1
        RETURNING id, "updatedAt"
      )
      INSERT INTO messages ("conversationId", "senderId", body, "createdAt")
      SELECT id, $2, $3, "updatedAt" FROM activity
      RETURNING id, "conversationId", "senderId", body,
                ${messageTimestampSql('"createdAt"')} AS "createdAt"
    `,
      [conversationId, senderId, body],
    );
    return rows[0] ?? null;
  }
}
