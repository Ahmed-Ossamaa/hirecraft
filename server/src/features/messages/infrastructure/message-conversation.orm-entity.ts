import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
  Unique,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { UserOrmEntity } from '@/features/users/infrastructure/user.orm-entity';
import { CompanyOrmEntity } from '@/features/companies/infrastructure/company.orm-entity';
import { MessageConversationKind } from '../domain/message-conversation.entity';

@Entity('message_conversations')
@Unique('UQ_message_conversation_pair', [
  'participantLowId',
  'participantHighId',
])
@Unique('UQ_message_company_candidate', ['companyId', 'candidateId'])
@Check(
  'CHK_message_conversation_shape',
  `(
    (
      "kind" = 'DIRECT'
      AND "participantLowId" IS NOT NULL
      AND "participantHighId" IS NOT NULL
      AND "companyId" IS NULL
      AND "candidateId" IS NULL
    )
    OR
    (
      "kind" = 'COMPANY'
      AND "participantLowId" IS NULL
      AND "participantHighId" IS NULL
      AND "companyId" IS NOT NULL
      AND "candidateId" IS NOT NULL
    )
  )`,
)
@Check(
  'CHK_message_conversation_direct_order',
  '"participantLowId" IS NULL OR "participantLowId" < "participantHighId"',
)
@Index(
  'idx_message_conversation_low',
  ['participantLowId', 'updatedAt', 'id'],
  { where: '"participantLowId" IS NOT NULL' },
)
@Index(
  'idx_message_conversation_high',
  ['participantHighId', 'updatedAt', 'id'],
  { where: '"participantHighId" IS NOT NULL' },
)
@Index('idx_message_company_updated', ['companyId', 'updatedAt', 'id'], {
  where: '"companyId" IS NOT NULL',
})
@Index('idx_message_candidate_updated', ['candidateId', 'updatedAt', 'id'], {
  where: '"candidateId" IS NOT NULL',
})
export class MessageConversationOrmEntity {
  @PrimaryColumn({
    type: 'uuid',
    default: () => 'uuidv7()',
    primaryKeyConstraintName: 'PK_message_conversations',
  })
  id!: string;

  @Column({ type: 'enum', enum: MessageConversationKind })
  kind!: MessageConversationKind;

  @Column('uuid', { nullable: true })
  participantLowId?: string | null;

  @Column('uuid', { nullable: true })
  participantHighId?: string | null;

  @Column('uuid', { nullable: true })
  companyId?: string | null;

  @Column('uuid', { nullable: true })
  candidateId?: string | null;

  @ManyToOne(() => UserOrmEntity, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'participantLowId',
    foreignKeyConstraintName: 'FK_message_conversation_low_user',
  })
  participantLow?: UserOrmEntity;

  @ManyToOne(() => UserOrmEntity, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'participantHighId',
    foreignKeyConstraintName: 'FK_message_conversation_high_user',
  })
  participantHigh?: UserOrmEntity;

  @ManyToOne(() => UserOrmEntity, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'candidateId',
    foreignKeyConstraintName: 'FK_message_conversation_candidate',
  })
  candidate?: UserOrmEntity;

  @ManyToOne(() => CompanyOrmEntity, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'companyId',
    foreignKeyConstraintName: 'FK_message_conversation_company',
  })
  company?: CompanyOrmEntity;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
