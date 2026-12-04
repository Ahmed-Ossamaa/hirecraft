import type { Job } from '@/shared/api/generated/model';

export function getLocalizedMachineName(
  job: Pick<Job, 'machineNameEn' | 'machineNameAr'>,
  locale: string,
): string | undefined {
  const preferredName = locale === 'ar' ? job.machineNameAr : job.machineNameEn;
  const fallbackName = locale === 'ar' ? job.machineNameEn : job.machineNameAr;
  return preferredName?.trim() || fallbackName?.trim() || undefined;
}
