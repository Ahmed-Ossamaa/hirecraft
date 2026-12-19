import { PaginatedResult } from '@/common/pagination/paginated-results';
import {
  CompanyConversationTarget,
  DirectConversationTarget,
} from '../../domain/messages.repository';
import {
  MessageConversationView,
  MessageView,
} from '../read-models/message-read.models';

export const MESSAGE_READ_REPOSITORY = Symbol('MESSAGE_READ_REPOSITORY');

/** Built only from authenticated claims; company access is checked against active membership in SQL. */
export interface MessageAccessContext {
  userId: string;
  companyId?: string;
}
export interface MessagePageOptions {
  limit: number;
  cursor?: string;
  direction?: 'older' | 'newer';
}
export interface MessagePage {
  data: MessageView[];
  hasNext: boolean;
  nextCursor: string | null;
}
export interface MessageConversationSearchOptions {
  page: number;
  limit: number;
  search?: string;
}
export interface MessageReadRepositoryInterface {
  findConversations(
    context: MessageAccessContext,
    options: MessageConversationSearchOptions,
  ): Promise<PaginatedResult<MessageConversationView>>;
  findConversation(
    conversationId: string,
    context: MessageAccessContext,
  ): Promise<MessageConversationView | null>;
  /** Resolves only accessible pairs; never creates a conversation. */
  resolveConversation(
    target: DirectConversationTarget | CompanyConversationTarget,
    context: MessageAccessContext,
  ): Promise<string | null>;
  canAccessConversation(
    conversationId: string,
    context: MessageAccessContext,
  ): Promise<boolean>;
  findMessages(
    conversationId: string,
    context: MessageAccessContext,
    options: MessagePageOptions,
  ): Promise<MessagePage | null>;
  hasUnread(context: MessageAccessContext): Promise<boolean>;
}
