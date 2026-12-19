import { Module } from '@nestjs/common';
import { ApplicationsModule } from '@/features/applications/applications.module';
import { WorkerProfilesModule } from '@/features/worker-profiles/worker-profiles.module';
import { BillingModule } from '@/features/billing/billing.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '@/features/users/users.module';
import { CompaniesModule } from '@/features/companies/companies.module';
import { CompanyMembersModule } from '@/features/company-members/company-members.module';
import { MessageConversationOrmEntity } from './infrastructure/message-conversation.orm-entity';
import { MessageOrmEntity } from './infrastructure/message.orm-entity';
import { MessageReadStateOrmEntity } from './infrastructure/message-read-state.orm-entity';
import { MESSAGE_WRITE_REPOSITORY } from './domain/messages.repository';
import { MESSAGE_READ_REPOSITORY } from './application/ports/message-read.repository';
import { MESSAGE_ACCESS_PORT } from './application/ports/message-access.port';
import { MessageTypeormRepository } from './infrastructure/message.typeorm.repository';
import { MessageReadTypeormRepository } from './infrastructure/message-read.typeorm.repository';
import { MessageAccessAdapter } from './infrastructure/message-access.adapter';
import { MessagesService } from './messages.service';
import { MessagesController } from './messages.controller';

@Module({
  imports: [
    ApplicationsModule,
    WorkerProfilesModule,
    BillingModule,
    UsersModule,
    CompaniesModule,
    CompanyMembersModule,
    TypeOrmModule.forFeature([
      MessageConversationOrmEntity,
      MessageOrmEntity,
      MessageReadStateOrmEntity,
    ]),
  ],
  controllers: [MessagesController],
  providers: [
    MessagesService,
    { provide: MESSAGE_WRITE_REPOSITORY, useClass: MessageTypeormRepository },
    {
      provide: MESSAGE_READ_REPOSITORY,
      useClass: MessageReadTypeormRepository,
    },
    { provide: MESSAGE_ACCESS_PORT, useClass: MessageAccessAdapter },
  ],
})
export class MessagesModule {}
