import { ApiProperty } from '@nestjs/swagger';
import { PaginatedResult } from '@/common/pagination/paginated-results';
import { UserType } from '@/features/users/domain/user-type.enum';
import { MessageConversationKind } from '../domain/message-conversation.entity';

const timestamp = {
  type: String,
  format: 'date-time',
  pattern: '^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{6}Z$',
  example: '2026-12-13T10:20:30.123456Z',
};

export class MessageSenderDto {
  @ApiProperty() id!: string;
  @ApiProperty() firstName!: string;
  @ApiProperty() lastName!: string;
  @ApiProperty({ type: String, nullable: true }) avatarURL!: string | null;
  @ApiProperty({ enum: UserType }) userType!: UserType;
}

export class MessageDto {
  @ApiProperty() id!: string;
  @ApiProperty() conversationId!: string;
  @ApiProperty() senderId!: string;
  @ApiProperty() body!: string;
  @ApiProperty(timestamp) createdAt!: string;
  @ApiProperty({ type: MessageSenderDto }) sender!: MessageSenderDto;
}

export class MessageParticipantDto {
  @ApiProperty() id!: string;
  @ApiProperty() firstName!: string;
  @ApiProperty() lastName!: string;
  @ApiProperty({ type: String, nullable: true }) avatarURL!: string | null;
  @ApiProperty({ enum: UserType }) userType!: UserType;
}

export class MessageCompanyDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ type: String, nullable: true }) logoUrl!: string | null;
}

export class MessageConversationDto {
  @ApiProperty({ enum: MessageConversationKind })
  kind!: MessageConversationKind;
  @ApiProperty() id!: string;
  @ApiProperty({ type: MessageParticipantDto, isArray: true })
  participants!: MessageParticipantDto[];
  @ApiProperty({ type: MessageCompanyDto, nullable: true })
  company!: MessageCompanyDto | null;
  @ApiProperty({ type: MessageParticipantDto, nullable: true })
  candidate!: MessageParticipantDto | null;
  @ApiProperty({ type: MessageDto, nullable: true })
  latestMessage!: MessageDto | null;
  @ApiProperty() hasUnread!: boolean;
  @ApiProperty(timestamp) updatedAt!: string;
}

export class SendMessageResponseDto {
  @ApiProperty() conversationId!: string;
  @ApiProperty({ type: MessageDto }) message!: MessageDto;
}

export class MessageConversationsPageDto extends PaginatedResult<MessageConversationDto> {
  @ApiProperty({ type: MessageConversationDto, isArray: true })
  declare data: MessageConversationDto[];
}

export class ResolveConversationResponseDto {
  @ApiProperty({ type: String, format: 'uuid', nullable: true })
  conversationId!: string | null;
}

export class HasUnreadDto {
  @ApiProperty()
  hasUnread!: boolean;
}

export class MessagePageDto {
  @ApiProperty({ type: MessageDto, isArray: true }) data!: MessageDto[];
  @ApiProperty() hasNext!: boolean;
  @ApiProperty({ type: String, format: 'uuid', nullable: true }) nextCursor!:
    string | null;
}
