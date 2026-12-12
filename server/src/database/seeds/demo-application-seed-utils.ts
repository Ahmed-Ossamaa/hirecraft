import {
  EXPERIENCE_LEVEL_RANK,
  ExperienceLevel,
} from '../../features/jobs/domain/exp-level.enum';
import { ApplicationStatus } from '../../features/applications/domain/application-status.enum';

export interface ApplicationSeedMatch {
  jobId: string;
  jobCreatedAt: Date;
  jobMachineId: string;
  jobExperienceLevel: ExperienceLevel;
  workerProfileId: string;
  skillMachineId: string;
  skillExperienceLevel: ExperienceLevel;
}

export interface ApplicationSeedRow {
  jobId: string;
  workerProfileId: string;
  status: ApplicationStatus;
  createdAt: Date;
  updatedAt: Date;
}

export const APPLICATION_STATUS_WEIGHTS: ReadonlyArray<
  readonly [ApplicationStatus, number]
> = [
  [ApplicationStatus.PENDING, 55],
  [ApplicationStatus.SHORTLISTED, 15],
  [ApplicationStatus.INTERVIEW_SCHEDULED, 8],
  [ApplicationStatus.OFFERED, 5],
  [ApplicationStatus.OFFER_ACCEPTED, 2],
  [ApplicationStatus.OFFER_DECLINED, 2],
  [ApplicationStatus.REJECTED, 10],
  [ApplicationStatus.WITHDRAWN, 3],
];

function pairKey(match: ApplicationSeedMatch): string {
  return `${match.jobId}:${match.workerProfileId}`;
}

function statusForPosition(position: number, total: number): ApplicationStatus {
  const percentile = ((position + 1) * 100) / (total + 1);
  let cumulativeWeight = 0;

  for (const [status, weight] of APPLICATION_STATUS_WEIGHTS) {
    cumulativeWeight += weight;
    if (percentile < cumulativeWeight) return status;
  }

  return ApplicationStatus.WITHDRAWN;
}

export function buildApplicationSeedRows(
  matches: ApplicationSeedMatch[],
  seededAt: Date,
): ApplicationSeedRow[] {
  const eligibleByPair = new Map<string, ApplicationSeedMatch>();
  for (const match of matches) {
    if (
      match.jobMachineId !== match.skillMachineId ||
      EXPERIENCE_LEVEL_RANK[match.skillExperienceLevel] <
        EXPERIENCE_LEVEL_RANK[match.jobExperienceLevel]
    ) {
      continue;
    }
    eligibleByPair.set(pairKey(match), match);
  }

  const eligible = [...eligibleByPair.values()].sort(
    (left, right) =>
      left.workerProfileId.localeCompare(right.workerProfileId) ||
      left.jobId.localeCompare(right.jobId),
  );

  const statusesByPair = new Map<string, ApplicationStatus>();
  eligible.forEach((match, index) => {
    statusesByPair.set(
      pairKey(match),
      statusForPosition(index, eligible.length),
    );
  });

  const matchesByJob = new Map<string, ApplicationSeedMatch[]>();
  for (const match of eligible) {
    const group = matchesByJob.get(match.jobId) ?? [];
    group.push(match);
    matchesByJob.set(match.jobId, group);
  }

  const seededAtMs = seededAt.getTime();
  const rows: ApplicationSeedRow[] = [];
  for (const [jobId, jobMatches] of matchesByJob) {
    const jobCreatedAtMs = jobMatches[0].jobCreatedAt.getTime();
    const windowMs = seededAtMs - jobCreatedAtMs;
    if (windowMs <= jobMatches.length) {
      throw new Error(
        `Job ${jobId} does not have enough time between creation and seeding to assign distinct application timestamps after creation.`,
      );
    }

    jobMatches.sort((left, right) =>
      left.workerProfileId.localeCompare(right.workerProfileId),
    );
    jobMatches.forEach((match, index) => {
      const offsetMs = Math.floor(
        ((index + 1) * windowMs) / (jobMatches.length + 1),
      );
      const createdAt = new Date(jobCreatedAtMs + offsetMs);
      rows.push({
        jobId,
        workerProfileId: match.workerProfileId,
        status: statusesByPair.get(pairKey(match))!,
        createdAt,
        updatedAt: createdAt,
      });
    });
  }

  return rows.sort((left, right) =>
    `${left.jobId}:${left.workerProfileId}`.localeCompare(
      `${right.jobId}:${right.workerProfileId}`,
    ),
  );
}
