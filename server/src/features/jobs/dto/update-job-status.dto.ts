import { IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { JobStatus } from '../domain/job-status.enum';

export class UpdateCompanyJobStatusDto {
  @ApiProperty({
    enum: [JobStatus.DRAFT, JobStatus.PUBLISHED],
    example: JobStatus.PUBLISHED,
    description: 'New status for the job posting (DRAFT or PUBLISHED)',
  })
  @IsIn([JobStatus.DRAFT, JobStatus.PUBLISHED])
  status!: JobStatus.DRAFT | JobStatus.PUBLISHED;
}
