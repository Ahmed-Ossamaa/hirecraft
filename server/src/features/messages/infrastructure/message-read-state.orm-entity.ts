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

@Entity('message_read_states')
@Index('idx_message_read_states_user', ['userId', 'conversationId'])
export class MessageReadStateOrmEntity {
  @PrimaryColumn({
    type: 'uuid',
    primaryKeyConstraintName: 'PK_message_read_states',
  })
  conversationId!: string;

  @PrimaryColumn({
    type: 'uuid',
    primaryKeyConstraintName: 'PK_message_read_states',
  })
  userId!: string;

  @ManyToOne(() => MessageConversationOrmEntity, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'conversationId',
    foreignKeyConstraintName: 'FK_message_read_states_conversation',
  })
  conversation?: MessageConversationOrmEntity;

  @Column({ type: 'timestamptz' })
  lastReadAt!: Date;

  @Column('uuid', { nullable: true })
  lastReadMessageId!: string | null;

  @ManyToOne(() => UserOrmEntity, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'userId',
    foreignKeyConstraintName: 'FK_message_read_states_user',
  })
  user?: UserOrmEntity;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}
