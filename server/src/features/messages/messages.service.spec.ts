import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { UserType } from '@/features/users/domain/user-type.enum';
import { MessageWriteRepositoryInterface } from './domain/messages.repository';
import { MessageReadRepositoryInterface } from './application/ports/message-read.repository';
import { MessageAccessPort } from './application/ports/message-access.port';
import { MessagesService } from './messages.service';

type MockedPort<Port> = {
  [Key in keyof Port]: Port[Key] extends (...args: infer Args) => infer Result
    ? jest.Mock<Result, Args>
    : Port[Key];
};

function mockMethod<Method extends (...args: never[]) => unknown>() {
  return jest.fn<ReturnType<Method>, Parameters<Method>>();
}

describe('MessagesService', () => {
  let service: MessagesService;
  let writer: MockedPort<MessageWriteRepositoryInterface>;
  let reader: MockedPort<MessageReadRepositoryInterface>;
  let access: MockedPort<MessageAccessPort>;
  const target = { companyId: 'company-id', candidateId: 'candidate-id' };
  const message = {
    id: 'message-id',
    conversationId: 'conversation-id',
    senderId: 'actor-id',
    body: 'hello',
    createdAt: '2026-12-13T10:20:30.123456Z',
  };

  beforeEach(() => {
    writer = {
      sendDirectMessage:
        mockMethod<MessageWriteRepositoryInterface['sendDirectMessage']>(),
      sendCompanyMessage:
        mockMethod<MessageWriteRepositoryInterface['sendCompanyMessage']>(),
      sendInConversation:
        mockMethod<MessageWriteRepositoryInterface['sendInConversation']>(),
      markRead: mockMethod<MessageWriteRepositoryInterface['markRead']>(),
    };
    reader = {
      findConversations:
        mockMethod<MessageReadRepositoryInterface['findConversations']>(),
      findConversation:
        mockMethod<MessageReadRepositoryInterface['findConversation']>(),
      resolveConversation:
        mockMethod<
          MessageReadRepositoryInterface['resolveConversation']
        >().mockResolvedValue(null),
      canAccessConversation:
        mockMethod<MessageReadRepositoryInterface['canAccessConversation']>(),
      findMessages:
        mockMethod<MessageReadRepositoryInterface['findMessages']>(),
      hasUnread: mockMethod<MessageReadRepositoryInterface['hasUnread']>(),
    };
    access = {
      findMessagingUser: mockMethod<MessageAccessPort['findMessagingUser']>(),
      companyExists:
        mockMethod<MessageAccessPort['companyExists']>().mockResolvedValue(
          true,
        ),
      hasActiveCompanyMember:
        mockMethod<
          MessageAccessPort['hasActiveCompanyMember']
        >().mockResolvedValue(true),
      getSender: mockMethod<MessageAccessPort['getSender']>(),
      canInitiateCompanyContact:
        mockMethod<
          MessageAccessPort['canInitiateCompanyContact']
        >().mockResolvedValue(true),
    };
    access.findMessagingUser.mockResolvedValue({
      id: 'candidate-id',
      userType: UserType.CANDIDATE,
    });
    access.getSender.mockResolvedValue({
      id: 'actor-id',
      firstName: 'A',
      lastName: 'B',
      avatarURL: null,
      userType: UserType.CANDIDATE,
    });
    writer.sendDirectMessage.mockResolvedValue({
      conversationId: message.conversationId,
      message,
    });
    writer.sendCompanyMessage.mockResolvedValue({
      conversationId: message.conversationId,
      message,
    });
    writer.sendInConversation.mockResolvedValue(message);
    service = new MessagesService(writer, reader, access);
  });

  it.each([UserType.CANDIDATE, UserType.EMPLOYER, UserType.PLATFORM_ADMIN])(
    'allows %s to contact an administrator',
    async (type) => {
      access.findMessagingUser.mockResolvedValue({
        id: 'admin',
        userType: UserType.PLATFORM_ADMIN,
      });
      await service.sendDirectMessage('actor', type, 'admin', ' hello ');
      expect(writer.sendDirectMessage).toHaveBeenCalledWith(
        'actor',
        'admin',
        'hello',
      );
    },
  );

  it.each([UserType.CANDIDATE, UserType.EMPLOYER])(
    'rejects individual non-administrator contact from %s',
    async (type) => {
      await expect(
        service.sendDirectMessage('actor', type, 'candidate-id', 'hello'),
      ).rejects.toBeInstanceOf(ForbiddenException);
      expect(writer.sendDirectMessage).not.toHaveBeenCalled();
    },
  );

  it('allows administrator-to-candidate communication', async () => {
    await service.sendDirectMessage(
      'admin',
      UserType.PLATFORM_ADMIN,
      'candidate-id',
      'hello',
    );
    expect(writer.sendDirectMessage).toHaveBeenCalled();
  });

  it('normalizes UUIDs before self comparison', async () => {
    await expect(
      service.sendDirectMessage('ABC', UserType.PLATFORM_ADMIN, 'abc', 'hello'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('lets candidates contact companies without checking their own banned status or application eligibility', async () => {
    await service.sendCompanyMessage(
      'CANDIDATE-ID',
      UserType.CANDIDATE,
      undefined,
      target,
      'hello',
    );
    expect(access.findMessagingUser).not.toHaveBeenCalled();
    expect(access.canInitiateCompanyContact).not.toHaveBeenCalled();
    expect(writer.sendCompanyMessage).toHaveBeenCalledWith(
      'candidate-id',
      'company-id',
      'candidate-id',
      'hello',
    );
  });

  it('rejects a candidate impersonating another candidate', async () => {
    await expect(
      service.sendCompanyMessage(
        'outsider',
        UserType.CANDIDATE,
        undefined,
        target,
        'hello',
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('requires active membership and backend initiation eligibility', async () => {
    access.canInitiateCompanyContact.mockResolvedValue(false);
    await expect(
      service.sendCompanyMessage(
        'employer',
        UserType.EMPLOYER,
        'company-id',
        target,
        'hello',
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(writer.sendCompanyMessage).not.toHaveBeenCalled();
    access.hasActiveCompanyMember.mockResolvedValue(false);
    await expect(
      service.sendCompanyMessage(
        'employer',
        UserType.EMPLOYER,
        'company-id',
        target,
        'hello',
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rejects another company and administrator company initiation', async () => {
    await expect(
      service.sendCompanyMessage(
        'employer',
        UserType.EMPLOYER,
        'other-company',
        target,
        'hello',
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      service.sendCompanyMessage(
        'admin',
        UserType.PLATFORM_ADMIN,
        undefined,
        target,
        'hello',
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('replies to an existing accessible pair without checking application/subscription eligibility', async () => {
    reader.resolveConversation.mockResolvedValue('conversation-id');
    await service.sendCompanyMessage(
      'employer',
      UserType.EMPLOYER,
      'company-id',
      target,
      'hello',
    );
    expect(access.canInitiateCompanyContact).not.toHaveBeenCalled();
    expect(access.findMessagingUser).not.toHaveBeenCalled();
    expect(writer.sendInConversation).toHaveBeenCalledWith(
      'employer',
      'conversation-id',
      'hello',
    );
    expect(writer.sendCompanyMessage).not.toHaveBeenCalled();
  });

  it('requires an explicit retry if the candidate creates a thread during failed initiation', async () => {
    reader.resolveConversation
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce('conversation-id');
    access.canInitiateCompanyContact.mockResolvedValue(false);
    await expect(
      service.sendCompanyMessage(
        'employer',
        UserType.EMPLOYER,
        'company-id',
        target,
        'hello',
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(reader.resolveConversation).toHaveBeenCalledTimes(1);
    expect(writer.sendInConversation).not.toHaveBeenCalled();
    expect(writer.sendCompanyMessage).not.toHaveBeenCalled();
    await service.sendCompanyMessage(
      'employer',
      UserType.EMPLOYER,
      'company-id',
      target,
      'hello',
    );
    expect(writer.sendInConversation).toHaveBeenCalledTimes(1);
    expect(access.canInitiateCompanyContact).toHaveBeenCalledTimes(1);
  });

  it('resolves an empty composer without eligibility checks but rejects the unauthorized first send', async () => {
    access.canInitiateCompanyContact.mockResolvedValue(false);
    await expect(
      service.resolveConversation(
        'employer',
        UserType.EMPLOYER,
        'company-id',
        target,
      ),
    ).resolves.toEqual({ conversationId: null });
    expect(access.canInitiateCompanyContact).not.toHaveBeenCalled();
    expect(access.findMessagingUser).not.toHaveBeenCalled();
    expect(access.companyExists).not.toHaveBeenCalled();
    await expect(
      service.sendCompanyMessage(
        'employer',
        UserType.EMPLOYER,
        'company-id',
        target,
        'hello',
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(writer.sendCompanyMessage).not.toHaveBeenCalled();
  });

  it('does not recreate a missing existing conversation', async () => {
    reader.resolveConversation.mockResolvedValue('conversation-id');
    writer.sendInConversation.mockResolvedValue(null);
    await expect(
      service.sendCompanyMessage(
        'employer',
        UserType.EMPLOYER,
        'company-id',
        target,
        'hello',
      ),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(writer.sendCompanyMessage).not.toHaveBeenCalled();
  });

  it('does not write when sender projection fails', async () => {
    access.getSender.mockRejectedValue(new Error('unavailable'));
    await expect(
      service.sendDirectMessage(
        'admin',
        UserType.PLATFORM_ADMIN,
        'candidate-id',
        'hello',
      ),
    ).rejects.toThrow('unavailable');
    expect(writer.sendDirectMessage).not.toHaveBeenCalled();
  });

  it('resolves without persisting an empty conversation', async () => {
    await expect(
      service.resolveConversation(
        'candidate-id',
        UserType.CANDIDATE,
        undefined,
        target,
      ),
    ).resolves.toEqual({ conversationId: null });
    expect(writer.sendCompanyMessage).not.toHaveBeenCalled();
  });

  it.each([' ', 'a'.repeat(5001)])(
    'rejects invalid bodies before eligibility and persistence',
    async (body) => {
      await expect(
        service.sendCompanyMessage(
          'candidate-id',
          UserType.CANDIDATE,
          undefined,
          target,
          body,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(reader.resolveConversation).not.toHaveBeenCalled();
    },
  );

  it('checks access before acknowledging a displayed message', async () => {
    reader.canAccessConversation.mockResolvedValue(false);
    await expect(
      service.markRead('conversation-id', 'outsider', undefined, 'message-id'),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(writer.markRead).not.toHaveBeenCalled();
  });

  it('passes only the explicitly displayed boundary when replying', async () => {
    reader.canAccessConversation.mockResolvedValue(true);
    await service.reply(
      'actor-id',
      'company-id',
      'conversation-id',
      'hello',
      'SEEN-ID',
    );
    expect(writer.sendInConversation).toHaveBeenCalledWith(
      'actor-id',
      'conversation-id',
      'hello',
      'seen-id',
    );
    expect(access.canInitiateCompanyContact).not.toHaveBeenCalled();
  });
});
