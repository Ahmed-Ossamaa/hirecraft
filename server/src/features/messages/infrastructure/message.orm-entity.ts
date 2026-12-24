import {
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  Column,
} from 'typeorm';
import { MessageConversationOrmEntity } from './message-conversation.orm-entity';
import { UserOrmEntity } from '@/features/users/infrastructure/user.orm-entity';

@Entity('messages')
@Index('idx_messages_conversation_created', [
  'conversationId',
  'createdAt',
  'id',
])
export class MessageOrmEntity {
  @PrimaryColumn({
    type: 'uuid',
    default: () => 'uuidv7()',
    primaryKeyConstraintName: 'PK_messages',
  })
  id!: string;

  @Column('uuid')
  conversationId!: string;

  @ManyToOne(() => MessageConversationOrmEntity, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'conversationId',
    foreignKeyConstraintName: 'FK_messages_conversation',
  })
  conversation?: MessageConversationOrmEntity;

  @Column('uuid')
  senderId!: string;

  @ManyToOne(() => UserOrmEntity, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'senderId',
    foreignKeyConstraintName: 'FK_messages_sender',
  })
  sender?: UserOrmEntity;

  @Column({ type: 'text' })
  body!: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}
