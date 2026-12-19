import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserType } from '@/features/users/domain/user-type.enum';
import { MESSAGE_WRITE_REPOSITORY } from './domain/messages.repository';
import type {
  CompanyConversationTarget,
  DirectConversationTarget,
  MessageWriteRepositoryInterface,
} from './domain/messages.repository';
import { MESSAGE_READ_REPOSITORY } from './application/ports/message-read.repository';
import type {
  MessageAccessContext,
  MessageConversationSearchOptions,
  MessagePageOptions,
  MessageReadRepositoryInterface,
} from './application/ports/message-read.repository';
import { MESSAGE_ACCESS_PORT } from './application/ports/message-access.port';
import type { MessageAccessPort } from './application/ports/message-access.port';

type Target = DirectConversationTarget | CompanyConversationTarget;

@Injectable()
export class MessagesService {
  constructor(
    @Inject(MESSAGE_WRITE_REPOSITORY)
    private readonly writer: MessageWriteRepositoryInterface,
    @Inject(MESSAGE_READ_REPOSITORY)
    private readonly reader: MessageReadRepositoryInterface,
    @Inject(MESSAGE_ACCESS_PORT) private readonly access: MessageAccessPort,
  ) {}

  findConversations(
    userId: string,
    userType: UserType,
    companyId: string | undefined,
    options: MessageConversationSearchOptions,
  ) {
    return this.reader.findConversations(
      this.context(
        userId,
        userType === UserType.EMPLOYER ? companyId : undefined,
      ),
      options,
    );
  }

  async findConversation(
    userId: string,
    userType: UserType,
    companyId: string | undefined,
    conversationId: string,
  ) {
    const result = await this.reader.findConversation(
      conversationId.toLowerCase(),
      this.context(
        userId,
        userType === UserType.EMPLOYER ? companyId : undefined,
      ),
    );
    if (!result) throw new NotFoundException('Conversation not found.');
    return result;
  }

  async resolveConversation(
    userId: string,
    userType: UserType,
    companyId: string | undefined,
    target: Target,
  ) {
    const context = this.context(
      userId,
      userType === UserType.EMPLOYER ? companyId : undefined,
    );
    const normalized = this.target(target);
    this.assertTargetActor(context, userType, normalized);
    return {
      // A missing thread does not grant initiation permission; sending checks it.
      conversationId: await this.reader.resolveConversation(
        normalized,
        context,
      ),
    };
  }

  async findMessages(
    conversationId: string,
    userId: string,
    companyId: string | undefined,
    options: MessagePageOptions,
  ) {
    const result = await this.reader.findMessages(
      conversationId.toLowerCase(),
      this.context(userId, companyId),
      {
        ...options,
        cursor: options.cursor?.toLowerCase(),
      },
    );
    if (!result) throw new NotFoundException('Conversation not found.');
    return result;
  }

  sendDirectMessage(
    senderId: string,
    senderType: UserType,
    recipientId: string,
    body: string,
  ) {
    return this.sendToTarget(
      this.context(senderId),
      senderType,
      this.target({ recipientId }),
      body,
    );
  }

  sendCompanyMessage(
    senderId: string,
    senderType: UserType,
    companyId: string | undefined,
    target: CompanyConversationTarget,
    body: string,
  ) {
    return this.sendToTarget(
      this.context(
        senderId,
        senderType === UserType.EMPLOYER ? companyId : undefined,
      ),
      senderType,
      this.target(target),
      body,
    );
  }

  private async sendToTarget(
    context: MessageAccessContext,
    userType: UserType,
    target: Target,
    body: string,
  ) {
    const normalizedBody = this.normalizeBody(body);
    this.assertTargetActor(context, userType, target);
    const existingId = await this.resolveOrAuthorizeInitiation(
      context,
      userType,
      target,
    );
    const sender = await this.sender(context.userId);
    if (existingId) {
      const message = await this.writer.sendInConversation(
        context.userId,
        existingId,
        normalizedBody,
      );
      if (!message) throw new NotFoundException('Conversation not found.');
      return { conversationId: existingId, message: { ...message, sender } };
    }
    const result =
      'recipientId' in target
        ? await this.writer.sendDirectMessage(
            context.userId,
            target.recipientId,
            normalizedBody,
          )
        : await this.writer.sendCompanyMessage(
            context.userId,
            target.companyId,
            target.candidateId,
            normalizedBody,
          );
    return {
      conversationId: result.conversationId,
      message: { ...result.message, sender },
    };
  }

  async reply(
    senderId: string,
    companyId: string | undefined,
    conversationId: string,
    body: string,
    lastSeenMessageId?: string,
  ) {
    const normalizedBody = this.normalizeBody(body);
    const context = this.context(senderId, companyId);
    const id = conversationId.toLowerCase();
    if (!(await this.reader.canAccessConversation(id, context)))
      throw new NotFoundException('Conversation not found.');
    const sender = await this.sender(context.userId);
    const message = await this.writer.sendInConversation(
      context.userId,
      id,
      normalizedBody,
      lastSeenMessageId?.toLowerCase(),
    );
    if (!message) throw new NotFoundException('Conversation not found.');
    return { ...message, sender };
  }

  async markRead(
    conversationId: string,
    userId: string,
    companyId: string | undefined,
    lastSeenMessageId: string,
  ) {
    const id = conversationId.toLowerCase();
    const context = this.context(userId, companyId);
    if (!(await this.reader.canAccessConversation(id, context)))
      throw new NotFoundException('Conversation not found.');
    await this.writer.markRead(
      id,
      context.userId,
      lastSeenMessageId.toLowerCase(),
    );
  }

  hasUnread(userId: string, userType: UserType, companyId: string | undefined) {
    return this.reader.hasUnread(
      this.context(
        userId,
        userType === UserType.EMPLOYER ? companyId : undefined,
      ),
    );
  }

  private async resolveOrAuthorizeInitiation(
    context: MessageAccessContext,
    userType: UserType,
    target: Target,
  ) {
    const existing = await this.reader.resolveConversation(target, context);
    if (existing) return existing;
    if ('recipientId' in target) {
      const recipient = await this.access.findMessagingUser(target.recipientId);
      if (!recipient) throw new NotFoundException('Recipient not found.');
      if (
        userType !== UserType.PLATFORM_ADMIN &&
        recipient.userType !== UserType.PLATFORM_ADMIN
      )
        throw new ForbiddenException(
          'Direct conversations must involve an administrator.',
        );
    } else {
      if (
        userType === UserType.EMPLOYER &&
        !(await this.access.hasActiveCompanyMember(
          context.userId,
          target.companyId,
        ))
      )
        throw new ForbiddenException(
          'You are not an active member of this company.',
        );
      if (!(await this.access.companyExists(target.companyId)))
        throw new NotFoundException('Company not found.');
      if (userType === UserType.EMPLOYER) {
        const candidate = await this.access.findMessagingUser(
          target.candidateId,
        );
        if (candidate?.userType !== UserType.CANDIDATE)
          throw new NotFoundException('Candidate not found.');
        if (
          !(await this.access.canInitiateCompanyContact(
            target.companyId,
            target.candidateId,
          ))
        )
          throw new ForbiddenException(
            'This candidate is not eligible for a new company conversation.',
          );
      }
    }
    return null;
  }

  private assertTargetActor(
    context: MessageAccessContext,
    userType: UserType,
    target: Target,
  ) {
    if ('recipientId' in target) {
      if (target.recipientId === context.userId)
        throw new BadRequestException('You cannot message yourself.');
    } else if (userType === UserType.CANDIDATE) {
      if (target.candidateId !== context.userId)
        throw new ForbiddenException(
          'Candidates can only message from their own account.',
        );
    } else if (userType === UserType.EMPLOYER) {
      if (context.companyId !== target.companyId)
        throw new ForbiddenException(
          'You are not an active member of this company.',
        );
    } else {
      throw new ForbiddenException('Admins use direct conversations.');
    }
  }

  private async sender(userId: string) {
    const sender = await this.access.getSender(userId);
    if (!sender) throw new NotFoundException('Sender not found.');
    return sender;
  }

  private context(userId: string, companyId?: string): MessageAccessContext {
    return {
      userId: userId.toLowerCase(),
      companyId: companyId?.toLowerCase(),
    };
  }

  private target(target: Target): Target {
    return 'recipientId' in target
      ? { recipientId: target.recipientId.toLowerCase() }
      : {
          companyId: target.companyId.toLowerCase(),
          candidateId: target.candidateId.toLowerCase(),
        };
  }

  private normalizeBody(body: string) {
    const normalized = body.trim();
    if (!normalized) throw new BadRequestException('Message cannot be empty.');
    if (body.length > 5000)
      throw new BadRequestException('Message must not exceed 5000 characters.');
    return normalized;
  }
}
