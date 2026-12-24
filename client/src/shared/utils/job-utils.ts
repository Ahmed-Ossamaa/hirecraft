import type { Job } from "@/shared/api/generated/model";

export function formatSalaryRange(
  salaryRange?: string,
  salaryCurrency?: string,
): string | undefined {
  if (!salaryRange) return undefined;

  const currency = salaryCurrency?.trim();
  return currency ? `${salaryRange} ${currency}` : salaryRange;
}

export function getLocalizedMachineName(
  job: Pick<Job, "machineNameEn" | "machineNameAr">,
  locale: string,
): string | undefined {
  const preferredName = locale === "ar" ? job.machineNameAr : job.machineNameEn;
  const fallbackName = locale === "ar" ? job.machineNameEn : job.machineNameAr;
  return preferredName?.trim() || fallbackName?.trim() || undefined;
}
