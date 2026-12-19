import { UserType } from '@/features/users/domain/user-type.enum';
import { Message } from '../../domain/message.entity';
import { MessageConversationKind } from '../../domain/message-conversation.entity';

export interface MessageSenderView {
  id: string;
  firstName: string;
  lastName: string;
  avatarURL: string | null;
  userType: UserType;
}

export interface MessageView extends Message {
  sender: MessageSenderView;
}

export interface MessageParticipantView {
  id: string;
  firstName: string;
  lastName: string;
  avatarURL: string | null;
  userType: UserType;
}

export interface MessageCompanyView {
  id: string;
  name: string;
  logoUrl: string | null;
}

export interface MessageConversationView {
  id: string;
  kind: MessageConversationKind;
  participants: MessageParticipantView[];
  company: MessageCompanyView | null;
  candidate: MessageParticipantView | null;
  latestMessage: MessageView | null;
  hasUnread: boolean;
  updatedAt: string;
}
