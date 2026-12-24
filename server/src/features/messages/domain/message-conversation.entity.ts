import { UserType } from '@/features/users/domain/user-type.enum';
import { Message } from './message.entity';

export enum MessageConversationKind {
  DIRECT = 'DIRECT',
  COMPANY = 'COMPANY',
}

export class MessageParticipant {
  id!: string;
  firstName!: string;
  lastName!: string;
  avatarURL!: string | null;
  userType!: UserType;
}

export class MessageCompany {
  id!: string;
  name!: string;
  logoUrl!: string | null;
}

export class MessageConversation {
  kind!: MessageConversationKind;
  id!: string;
  participants!: MessageParticipant[];
  company!: MessageCompany | null;
  candidate!: MessageParticipant | null;
  latestMessage!: Message | null;
  hasUnread!: boolean;
  updatedAt!: string;
}
