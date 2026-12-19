import { UserType } from '@/features/users/domain/user-type.enum';

export class MessageSender {
  id!: string;
  firstName!: string;
  lastName!: string;
  avatarURL!: string | null;
  userType!: UserType;
}

export class Message {
  id!: string;
  conversationId!: string;
  senderId!: string;
  body!: string;
  createdAt!: string;
  sender?: MessageSender;
}
