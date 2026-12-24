import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  CompanyConversationTarget,
  DirectConversationTarget,
} from '../domain/messages.repository';
import {
  MessageAccessContext,
  MessageReadRepositoryInterface,
  MessageConversationSearchOptions,
  MessagePageOptions,
  MessagePage,
} from '../application/ports/message-read.repository';
import {
  MessageConversationView,
  MessageView,
} from '../application/read-models/message-read.models';
import { MessageConversationOrmEntity } from './message-conversation.orm-entity';
import { messageTimestampSql } from './message-sql';

@Injectable()
export class MessageReadTypeormRepository implements MessageReadRepositoryInterface {
  constructor(
    @InjectRepository(MessageConversationOrmEntity)
    private readonly conversations: Repository<MessageConversationOrmEntity>,
  ) {}

  async findConversations(
    context: MessageAccessContext,
    options: MessageConversationSearchOptions,
  ) {
    const params: unknown[] = this.params(context);
    const clauses = [this.accessSql()];
    const search = options.search?.trim().replace(/\s+/g, ' ');
    if (search) {
      params.push('%' + search.replace(/[!%_]/g, '!$&') + '%');
      clauses.push(
        `(${this.searchNameSql()}) ILIKE $${params.length} ESCAPE '!'`,
      );
    }
    const where = clauses.join(' AND ');
    const counts = await this.conversations.query<Array<{ total: number }>>(
      `SELECT COUNT(*)::int AS total FROM message_conversations c WHERE ${where}`,
      params,
    );
    const page = Math.max(1, options.page),
      limit = Math.max(1, Math.min(100, options.limit));
    const rows = await this.project(
      `SELECT c.* FROM message_conversations c WHERE ${where}
       ORDER BY c."updatedAt" DESC, c.id DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, (page - 1) * limit],
    );
    const total = Number(counts[0]?.total ?? 0);
    return {
      data: rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findConversation(
    conversationId: string,
    context: MessageAccessContext,
  ) {
    const rows = await this.project(
      `SELECT c.* FROM message_conversations c WHERE ${this.accessSql()} AND c.id = $3`,
      [...this.params(context), conversationId],
    );
    return rows[0] ?? null;
  }

  async resolveConversation(
    target: DirectConversationTarget | CompanyConversationTarget,
    context: MessageAccessContext,
  ) {
    const direct = 'recipientId' in target;
    const pair = direct
      ? [context.userId, target.recipientId]
          .map((id) => id.toLowerCase())
          .sort()
      : [target.companyId, target.candidateId];
    const rows = await this.conversations.query<Array<{ id: string }>>(
      `
      SELECT c.id FROM message_conversations c WHERE ${this.accessSql()} AND
      ${direct ? 'c."participantLowId" = $3 AND c."participantHighId" = $4' : 'c."companyId" = $3 AND c."candidateId" = $4'}
    `,
      [...this.params(context), ...pair],
    );
    return rows[0]?.id ?? null;
  }

  async canAccessConversation(
    conversationId: string,
    context: MessageAccessContext,
  ) {
    const rows = await this.conversations.query<Array<{ allowed: boolean }>>(
      `
      SELECT EXISTS(SELECT 1 FROM message_conversations c WHERE ${this.accessSql()} AND c.id = $3) AS allowed
    `,
      [...this.params(context), conversationId],
    );
    return Boolean(rows[0]?.allowed);
  }

  async findMessages(
    conversationId: string,
    context: MessageAccessContext,
    options: MessagePageOptions,
  ): Promise<MessagePage | null> {
    const access = await this.conversations.query<
      Array<{ cursorId: string | null }>
    >(
      `
      SELECT boundary.id AS "cursorId" FROM message_conversations c
      LEFT JOIN messages boundary ON boundary.id = $4::uuid AND boundary."conversationId" = c.id
      WHERE ${this.accessSql()} AND c.id = $3
    `,
      [...this.params(context), conversationId, options.cursor ?? null],
    );
    if (!access.length) return null;
    if (options.direction === 'newer' && !options.cursor)
      throw new BadRequestException('Newer messages require a cursor.');
    if (options.cursor && !access[0].cursorId)
      throw new BadRequestException('Cursor must belong to this conversation.');
    const newer = options.direction === 'newer';
    const limit = Math.max(1, Math.min(100, options.limit));
    const rows = await this.conversations.query<MessageView[]>(
      `
      SELECT m.id, m."conversationId", m."senderId", m.body,
        ${messageTimestampSql('m."createdAt"')} AS "createdAt", ${this.userJson('u')} AS sender
      FROM messages m JOIN users u ON u.id = m."senderId"
      WHERE m."conversationId" = $1
        ${
          options.cursor
            ? `AND (m."createdAt", m.id) ${newer ? '>' : '<'}
          (SELECT "createdAt", id FROM messages WHERE id = $2 AND "conversationId" = $1)`
            : ''
        }
      ORDER BY m."createdAt" ${newer ? 'ASC' : 'DESC'}, m.id ${newer ? 'ASC' : 'DESC'}
      LIMIT $${options.cursor ? 3 : 2}
    `,
      options.cursor
        ? [conversationId, options.cursor, limit + 1]
        : [conversationId, limit + 1],
    );
    const hasNext = rows.length > limit;
    const data = rows.slice(0, limit);
    const nextCursor = hasNext ? data[data.length - 1].id : null;
    if (!newer) data.reverse();
    return { data, hasNext, nextCursor };
  }

  async hasUnread(context: MessageAccessContext) {
    const rows = await this.conversations.query<Array<{ unread: boolean }>>(
      `
      SELECT EXISTS(
        SELECT 1 FROM message_conversations c ${this.boundaryJoins()}
        WHERE ${this.accessSql()} AND ${this.unreadSql()}
      ) AS unread
    `,
      this.params(context),
    );
    return Boolean(rows[0]?.unread);
  }

  private project(
    pageSql: string,
    params: unknown[],
  ): Promise<MessageConversationView[]> {
    return this.conversations.query<MessageConversationView[]>(
      `
      WITH page AS (${pageSql})
      SELECT c.id, c.kind, ${messageTimestampSql('c."updatedAt"')} AS "updatedAt",
        CASE WHEN c.kind = 'DIRECT' THEN jsonb_build_array(${this.userJson('lo')}, ${this.userJson('hi')})
             ELSE '[]'::jsonb END AS participants,
        CASE WHEN co.id IS NULL THEN NULL ELSE jsonb_build_object('id', co.id, 'name', co.name, 'logoUrl', co."logoUrl") END AS company,
        CASE WHEN candidate.id IS NULL THEN NULL ELSE ${this.userJson('candidate')} END AS candidate,
        latest.message AS "latestMessage", ${this.unreadSql()} AS "hasUnread"
      FROM page c
      LEFT JOIN users lo ON lo.id = c."participantLowId"
      LEFT JOIN users hi ON hi.id = c."participantHighId"
      LEFT JOIN users candidate ON candidate.id = c."candidateId"
      LEFT JOIN companies co ON co.id = c."companyId"
      ${this.boundaryJoins()}
      LEFT JOIN LATERAL (
        SELECT jsonb_build_object('id', m.id, 'conversationId', m."conversationId", 'senderId', m."senderId",
          'body', m.body, 'createdAt', ${messageTimestampSql('m."createdAt"')}, 'sender', ${this.userJson('u')}) AS message
        FROM messages m JOIN users u ON u.id = m."senderId"
        WHERE m."conversationId" = c.id ORDER BY m."createdAt" DESC, m.id DESC LIMIT 1
      ) latest ON true
      ORDER BY c."updatedAt" DESC, c.id DESC
    `,
      params,
    );
  }

  private params(context: MessageAccessContext): unknown[] {
    return [context.userId, context.companyId ?? null];
  }

  private accessSql() {
    return `( (c."participantLowId" IS NOT NULL AND c."participantLowId" = $1)
      OR (c."participantHighId" IS NOT NULL AND c."participantHighId" = $1)
      OR (c."candidateId" IS NOT NULL AND c."candidateId" = $1)
      OR (c."companyId" IS NOT NULL AND $2::uuid IS NOT NULL AND c."companyId" = $2 AND EXISTS(
        SELECT 1 FROM company_members acm WHERE acm."companyId" = c."companyId" AND acm."userId" = $1 AND acm.status = 'ACTIVE'))) `;
  }

  private boundaryJoins() {
    return `LEFT JOIN message_read_states rs ON rs."conversationId" = c.id AND rs."userId" = $1
      LEFT JOIN company_members cm ON cm."companyId" = c."companyId" AND cm."userId" = $1 AND cm.status = 'ACTIVE'`;
  }

  private unreadSql() {
    return `EXISTS(SELECT 1 FROM messages unread_message
      WHERE unread_message."conversationId" = c.id AND unread_message."senderId" <> $1
        AND unread_message."createdAt" > COALESCE(cm."joinedAt", 'epoch'::timestamptz)
        AND (unread_message."createdAt", unread_message.id) >
          (COALESCE(rs."lastReadAt", 'epoch'::timestamptz),
           COALESCE(rs."lastReadMessageId", '00000000-0000-0000-0000-000000000000'::uuid)))`;
  }

  private userJson(alias: string) {
    return `jsonb_build_object('id', ${alias}.id, 'firstName', ${alias}."firstName",
      'lastName', ${alias}."lastName", 'avatarURL', ${alias}."avatarURL", 'userType', ${alias}."userType")`;
  }

  private searchNameSql() {
    return `CASE WHEN c.kind = 'DIRECT' THEN (
        SELECT regexp_replace(concat_ws(' ', u."firstName", u."lastName"), '\\s+', ' ', 'g') FROM users u
        WHERE u.id = CASE WHEN c."participantLowId" = $1 THEN c."participantHighId" ELSE c."participantLowId" END)
      WHEN c."candidateId" = $1 THEN (SELECT regexp_replace(co.name, '\\s+', ' ', 'g') FROM companies co WHERE co.id = c."companyId")
      ELSE (SELECT regexp_replace(concat_ws(' ', u."firstName", u."lastName"), '\\s+', ' ', 'g') FROM users u WHERE u.id = c."candidateId") END`;
  }
}
