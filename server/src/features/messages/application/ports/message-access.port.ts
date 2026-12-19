import { UserType } from '@/features/users/domain/user-type.enum';
import { MessageSenderView } from '../read-models/message-read.models';

export const MESSAGE_ACCESS_PORT = Symbol('MESSAGE_ACCESS_PORT');

export interface MessagingUser {
  id: string;
  userType: UserType;
}

export interface MessageAccessPort {
  findMessagingUser(userId: string): Promise<MessagingUser | null>;
  companyExists(companyId: string): Promise<boolean>;
  hasActiveCompanyMember(userId: string, companyId: string): Promise<boolean>;
  getSender(userId: string): Promise<MessageSenderView | null>;
  canInitiateCompanyContact(
    companyId: string,
    candidateId: string,
  ): Promise<boolean>;
}
