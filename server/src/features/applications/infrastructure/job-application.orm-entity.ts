import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApplicationStatus } from '../domain/application-status.enum';
import { JobOrmEntity } from '../../jobs/infrastructure/job.orm-entity';
import { WorkerProfileOrmEntity } from '../../worker-profiles/infrastructure/worker-profile.orm-entity';

@Entity('job_applications')
@Index(['jobId', 'workerProfileId'], { unique: true })
export class JobApplicationOrmEntity {
  @PrimaryColumn({ type: 'uuid', default: () => 'uuidv7()' })
  id!: string;

  @Column({ type: 'uuid' })
  jobId!: string;

  @Column({ type: 'uuid' })
  workerProfileId!: string;

  @Column({
    type: 'enum',
    enum: ApplicationStatus,
    default: ApplicationStatus.PENDING,
  })
  status!: ApplicationStatus;

  @Column({ type: 'text', nullable: true })
  coverLetter?: string;

  @Column({ type: 'boolean', default: false })
  isArchived?: boolean;

  @Column({ type: 'boolean', default: false })
  isStarred?: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;

  // --- Relations ---

  @ManyToOne(() => JobOrmEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'jobId' })
  job!: JobOrmEntity;

  @ManyToOne(() => WorkerProfileOrmEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'workerProfileId' })
  workerProfile!: WorkerProfileOrmEntity;
}
