import { MachineOrmEntity } from '@/features/machines/infrastructure/machine.orm-entity';
import {
  Entity,
  PrimaryColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('machine_categories')
export class MachineCategoryOrmEntity {
  @PrimaryColumn({ type: 'uuid', default: () => 'uuidv7()' })
  id!: string;

  @Column({ type: 'varchar', length: 100 })
  nameEn!: string;

  @Column({ type: 'varchar', length: 100 })
  nameAr!: string;

  @Index('idx_machine_categories_CreatedAt')
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @OneToMany(() => MachineOrmEntity, (machine) => machine.category)
  machines!: MachineOrmEntity[];
}
