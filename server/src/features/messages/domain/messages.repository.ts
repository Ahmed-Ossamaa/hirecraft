import { Message } from './message.entity';

export const MESSAGE_WRITE_REPOSITORY = Symbol('MESSAGE_WRITE_REPOSITORY');

export interface DirectConversationTarget {
  recipientId: string;
}
export interface CompanyConversationTarget {
  companyId: string;
  candidateId: string;
}

export interface MessageWriteRepositoryInterface {
  sendDirectMessage(
    senderId: string,
    recipientId: string,
    body: string,
  ): Promise<{ conversationId: string; message: Message }>;
  sendCompanyMessage(
    senderId: string,
    companyId: string,
    candidateId: string,
    body: string,
  ): Promise<{ conversationId: string; message: Message }>;
  sendInConversation(
    senderId: string,
    conversationId: string,
    body: string,
    lastSeenMessageId?: string,
  ): Promise<Message | null>;
  markRead(
    conversationId: string,
    userId: string,
    lastSeenMessageId: string,
  ): Promise<void>;
}
