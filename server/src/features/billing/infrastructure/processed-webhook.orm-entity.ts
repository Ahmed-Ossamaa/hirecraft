import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

import { PaymentProviderName } from '@/integrations/payment/domain/payment-provider.interface';

@Entity('processed_webhooks')
@Index('IDX_UNIQUE_PROCESSED_WEBHOOK', ['provider', 'eventId'], {
  unique: true,
})
export class ProcessedWebhookOrmEntity {
  @PrimaryColumn({ type: 'uuid', default: () => 'uuidv7()' })
  id!: string;

  @Column({
    type: 'enum',
    enum: PaymentProviderName,
  })
  provider!: PaymentProviderName;

  @Column({ type: 'varchar' })
  eventId!: string;

  @Column({ type: 'varchar' })
  type!: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}
