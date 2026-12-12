import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('maintenance_state')
export class MaintenanceStateOrmEntity {
  @PrimaryColumn({ type: 'varchar', length: 64 })
  key!: string;

  @Column({ type: 'timestamptz', nullable: true })
  lastSuccessfulScheduledAt!: Date | null;
}
