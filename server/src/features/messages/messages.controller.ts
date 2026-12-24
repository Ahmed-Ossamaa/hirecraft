import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/role.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { UserType } from '@/features/users/domain/user-type.enum';
import { MarkMessageReadDto } from './dto/mark-message-read.dto';
import { ApiStandardResponse } from '@/common/swagger/api-standard-response.decorator';
import { ReplyMessageDto } from './dto/reply-message.dto';
import { SendMessageDto } from './dto/send-message.dto';
import {
  MessageConversationsQueryDto,
  MessageHistoryQueryDto,
  ResolveConversationQueryDto,
} from './dto/message-query.dto';
import { SendCompanyMessageDto } from './dto/send-company-message.dto';
import {
  HasUnreadDto,
  MessageConversationDto,
  MessageConversationsPageDto,
  MessageDto,
  MessagePageDto,
  ResolveConversationResponseDto,
  SendMessageResponseDto,
} from './dto/message-responses.dto';
import { MessagesService } from './messages.service';

const MESSAGE_ROLES = [
  UserType.CANDIDATE,
  UserType.EMPLOYER,
  UserType.PLATFORM_ADMIN,
];

@ApiTags('Messages')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(...MESSAGE_ROLES)
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get('conversations')
  @ApiOperation({
    summary: 'List accessible conversations with counterpart search',
  })
  @ApiStandardResponse(MessageConversationsPageDto)
  findConversations(
    @CurrentUser('id') userId: string,
    @CurrentUser('userType') userType: UserType,
    @CurrentUser('companyId') companyId: string | undefined,
    @Query() query: MessageConversationsQueryDto,
  ) {
    return this.messagesService.findConversations(userId, userType, companyId, {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      search: query.search,
    });
  }

  @Get('conversations/resolve')
  @ApiOperation({
    summary:
      'Resolve an existing direct or company conversation without creating it',
  })
  @ApiStandardResponse(ResolveConversationResponseDto)
  resolve(
    @CurrentUser('id') userId: string,
    @CurrentUser('userType') userType: UserType,
    @CurrentUser('companyId') companyId: string | undefined,
    @Query() query: ResolveConversationQueryDto,
  ) {
    const direct = !!query.recipientId;
    if (
      direct === (!!query.companyId || !!query.candidateId) ||
      (!direct && (!query.companyId || !query.candidateId))
    ) {
      throw new BadRequestException(
        'Provide recipientId or both companyId and candidateId.',
      );
    }
    return this.messagesService.resolveConversation(
      userId,
      userType,
      companyId,
      direct
        ? { recipientId: query.recipientId! }
        : { companyId: query.companyId!, candidateId: query.candidateId! },
    );
  }

  @Get('has-unread')
  @ApiOperation({
    summary: 'Return whether the current user has any unread messages',
  })
  @ApiStandardResponse(HasUnreadDto)
  async hasUnread(
    @CurrentUser('id') userId: string,
    @CurrentUser('userType') userType: UserType,
    @CurrentUser('companyId') companyId: string | undefined,
  ) {
    return {
      hasUnread: await this.messagesService.hasUnread(
        userId,
        userType,
        companyId,
      ),
    };
  }

  @Get('conversations/:id')
  @ApiOperation({
    summary: 'Get an accessible conversation and its latest message',
  })
  @ApiStandardResponse(MessageConversationDto)
  findConversation(
    @CurrentUser('id') userId: string,
    @CurrentUser('userType') userType: UserType,
    @CurrentUser('companyId') companyId: string | undefined,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.messagesService.findConversation(
      userId,
      userType,
      companyId,
      id,
    );
  }

  @Get('conversations/:id/messages')
  @ApiOperation({
    summary: 'Get paginated messages in an accessible conversation',
  })
  @ApiStandardResponse(MessagePageDto)
  findMessages(
    @CurrentUser('id') userId: string,
    @CurrentUser('companyId') companyId: string | undefined,
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: MessageHistoryQueryDto,
  ) {
    return this.messagesService.findMessages(id, userId, companyId, {
      limit: query.limit ?? 50,
      cursor: query.cursor,
      direction: query.direction,
    });
  }

  @Post('direct')
  @ApiOperation({ summary: 'Send a direct message involving an administrator' })
  @ApiStandardResponse(SendMessageResponseDto, 201)
  sendDirect(
    @CurrentUser('id') senderId: string,
    @CurrentUser('userType') senderType: UserType,
    @Body() dto: SendMessageDto,
  ) {
    return this.messagesService.sendDirectMessage(
      senderId,
      senderType,
      dto.recipientId,
      dto.body,
    );
  }

  @Post('company-conversations')
  @ApiOperation({
    summary: 'Candidate or employer sends to a shared company-candidate inbox',
  })
  @ApiStandardResponse(SendMessageResponseDto, 201)
  sendCompany(
    @CurrentUser('id') senderId: string,
    @CurrentUser('userType') senderType: UserType,
    @CurrentUser('companyId') companyId: string | undefined,
    @Body() dto: SendCompanyMessageDto,
  ) {
    return this.messagesService.sendCompanyMessage(
      senderId,
      senderType,
      companyId,
      { companyId: dto.companyId, candidateId: dto.candidateId },
      dto.body,
    );
  }

  @Post('conversations/:id/replies')
  @ApiOperation({ summary: 'Reply in a conversation the user can access' })
  @ApiStandardResponse(MessageDto, 201)
  reply(
    @CurrentUser('id') senderId: string,
    @CurrentUser('companyId') companyId: string | undefined,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReplyMessageDto,
  ) {
    return this.messagesService.reply(
      senderId,
      companyId,
      id,
      dto.body,
      dto.lastSeenMessageId,
    );
  }

  @Patch('conversations/:id/read')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Mark a conversation as read for the current user' })
  @ApiResponse({ status: 204, description: 'Conversation marked as read.' })
  markRead(
    @CurrentUser('id') userId: string,
    @CurrentUser('companyId') companyId: string | undefined,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: MarkMessageReadDto,
  ) {
    return this.messagesService.markRead(
      id,
      userId,
      companyId,
      dto.lastSeenMessageId,
    );
  }
}
