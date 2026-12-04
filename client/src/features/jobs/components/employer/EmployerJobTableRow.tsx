import React from 'react';
import Link from '@/shared/i18n/LocalizedLink';
import { JobWithStatsDto } from '@/shared/api/generated/model';
import { Button } from '@/shared/components/ui/Button';
import { JobStatusBadge } from '@/shared/components/ui/JobStatusBadge';
import { MdOpenInNew, MdPeopleOutline, MdPersonSearch } from 'react-icons/md';
import {
  formatTimeAgo,
  formatDateTimeTooltip,
  getIsoString,
} from '@/shared/utils/date-utils';
import { JobActionMenu } from './JobActionMenu';
import { useTranslations, useLocale } from 'next-intl';
import { getLocalizedField } from '@/shared/i18n/getLocalizedField';

interface EmployerJobTableRowProps {
  job: JobWithStatsDto;
  onSelect: (job: JobWithStatsDto) => void;
  hasCandidateSearchAccess: boolean;
}

export const EmployerJobTableRow: React.FC<EmployerJobTableRowProps> = ({
  job,
  onSelect,
  hasCandidateSearchAccess,
}) => {
  const t = useTranslations();
  const locale = useLocale();
  const machineName =
    getLocalizedField(job, 'machineName', locale) ||
    job.machineNameEn ||
    t('jobs.generalMachine');

  const publishTooltip = job.publishedAt
    ? t('jobs.table.firstPublish', {
        date: formatDateTimeTooltip(job.publishedAt) || '',
      })
    : t('jobs.table.notPublished');

  return (
    <tr className="hover:bg-row-hover transition-colors group">
      {/* Job Title & Machine */}
      <td className="px-5 py-3.5 align-middle ">
        <button
          onClick={() => onSelect(job)}
          className="font-medium text-foreground hover:text-primary transition-colors text-[15px] text-start inline-flex items-center gap-1 group max-w-60 sm:max-w-70 cursor-pointer"
          title={job.title}
        >
          <span className="truncate">{job.title}</span>
          <MdOpenInNew className="text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
        </button>
        <div className="text-muted-foreground text-xs mt-0.5">
          {machineName}
        </div>
      </td>

      {/* Status Badge */}
      <td className="px-5 py-3.5 align-middle">
        <span
          className="cursor-help"
          title={publishTooltip}
          suppressHydrationWarning
        >
          <JobStatusBadge status={job.status} />
        </span>
      </td>

      {/* Type & Experience */}
      <td className="px-5 py-3.5 align-middle text-sm text-foreground">
        <div className="text-foreground">
          {job.jobType ? t(`enums.jobType.${job.jobType}`) : ''}
        </div>
        <div className="text-muted-foreground text-xs mt-0.5">
          {job.experienceLevel
            ? t(`enums.experienceLevel.${job.experienceLevel}`)
            : ''}
        </div>
      </td>

      {/* Applicants Count */}
      <td className="px-5 py-3.5 align-middle text-center">
        <Link
          href={`/dashboard/company/jobs/${job.id}/applicants`}
          className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline hover:text-primary/80 transition-colors"
          title={t('jobs.actions.viewApplicants')}
        >
          <span className="text-base">{job.applicationCount || 0}</span>
        </Link>
      </td>

      {/* Posted Date */}
      <td className="px-5 py-3.5 align-middle text-muted-foreground text-sm whitespace-nowrap">
        <time
          dateTime={getIsoString(job.createdAt)}
          className="cursor-help"
          title={formatDateTimeTooltip(job.createdAt)}
          suppressHydrationWarning
        >
          {formatTimeAgo(job.createdAt, locale)}
        </time>
      </td>

      {/* Actions */}
      <td className="px-5 py-3.5 align-middle text-end">
        <div className="flex items-center justify-end gap-2">
          <Link
            href={`/dashboard/company/jobs/${job.id}/applicants`}
            title={t('jobs.actions.viewApplicants')}
          >
            <Button size="sm" className="p-1.5">
              <MdPeopleOutline />
            </Button>
          </Link>
          {hasCandidateSearchAccess && (
            <Link
              href={`/dashboard/company/candidates?jobId=${encodeURIComponent(job.id)}`}
              title={t('jobs.actions.viewMatchingCandidates')}
            >
              <Button size="sm" variant="outline" className="p-1.5">
                <MdPersonSearch />
              </Button>
            </Link>
          )}
          <JobActionMenu job={job} />
        </div>
      </td>
    </tr>
  );
};
