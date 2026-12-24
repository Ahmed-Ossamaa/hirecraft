"use client";

import React, { useState } from "react";
import {
  MdLocationOn,
  MdPrecisionManufacturing,
  MdAttachMoney,
  MdWorkOutline,
  MdAccessTime,
  MdArrowForward,
  MdWorkspacePremium,
  MdBookmark,
  MdBookmarkBorder,
  MdPeopleOutline,
  MdEdit,
  MdTimelapse,
} from "react-icons/md";
import { Button } from "@/shared/components/ui/Button";
import { Job, UserUserType } from "@/shared/api/generated/model";
import { ApplyModal } from "@/features/applications/components/ApplyModal";
import Link from "@/shared/i18n/LocalizedLink";
import { useLocalizedRouter as useRouter } from "@/shared/i18n/useLocalizedRouter";
import { toast } from "sonner";
import { useAuthStore } from "@/shared/stores/auth-store";
import {
  useSavedJobs,
  useToggleSaveJob,
} from "@/features/jobs/api/useSavedJobs";
import {
  formatTimeAgo,
  formatDateTimeTooltip,
  getIsoString,
} from "@/shared/utils/date-utils";
import { useTranslations, useLocale } from "next-intl";
import {
  formatSalaryRange,
  getLocalizedMachineName,
} from "@/shared/utils/job-utils";

interface JobDetailProps {
  job: Job | null;
  isModal?: boolean;
}

export const JobDetail: React.FC<JobDetailProps> = ({
  job,
  isModal = false,
}) => {
  const t = useTranslations();
  const locale = useLocale();
  const dir = locale === "ar" ? "rtl" : "ltr";
  const machineName = job ? getLocalizedMachineName(job, locale) : undefined;
  const salary = job
    ? formatSalaryRange(job.salaryRange, job.salaryCurrency)
    : undefined;
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const organizationId = useAuthStore((s) => s.organizationId);

  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const { isJobSaved } = useSavedJobs();
  const { toggleSave, isPending } = useToggleSaveJob();

  const isEmployer = user?.userType === UserUserType.EMPLOYER;
  const isOwner = Boolean(
    isEmployer && organizationId && job && organizationId === job.companyId,
  );

  const handleApplyClick = () => {
    if (!isAuthenticated) {
      toast.error(t("jobs.public.signInToApply"));
      router.push("/auth");
      return;
    }
    setIsApplyModalOpen(true);
  };
  if (!job) {
    return (
      <div
        className={`flex flex-col items-center justify-center h-full text-center p-8 bg-card ${isModal ? "" : "rounded-2xl border border-border"}`}
      >
        <MdWorkOutline className="text-6xl text-muted-foreground mb-4 opacity-50" />
        <h3 className="font-headline text-2xl text-foreground mb-2">
          {t("jobs.public.noJobSelected")}
        </h3>
        <p className="text-muted-foreground text-sm max-w-md">
          {t("jobs.public.selectJobDescription")}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`bg-card ${isModal ? "min-h-full" : "h-full rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col"}`}
    >
      {/* Header */}
      <div className="p-6 md:p-8 border-b border-border bg-card-hover/50 relative">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div>
            <h2 className="font-headline text-2xl md:text-3xl text-foreground tracking-tight mb-2 text-start">
              {job.title}
            </h2>
            <div className="flex flex-wrap items-center gap-y-2 text-muted-foreground font-medium mb-4">
              <Link href={`/company/${job.companyId}`}>
                <span
                  dir="auto"
                  className="text-primary hover:text-primary/80 hover:underline underline-offset-4 transition-colors "
                >
                  {job.companyName}
                </span>
              </Link>
              <span className="mx-2">•</span>
              <span dir="auto" className="flex items-center gap-1">
                <MdLocationOn />
                {job.city}, {job.country}
              </span>
              <span className="mx-2">•</span>
              <time
                dateTime={getIsoString(job.publishedAt ?? job.createdAt)}
                title={formatDateTimeTooltip(
                  job.publishedAt ?? job.createdAt,
                  locale,
                )}
                suppressHydrationWarning
                className="flex items-center gap-1 text-xs"
              >
                <MdTimelapse />
                {formatTimeAgo(job.publishedAt ?? job.createdAt, locale)}
              </time>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-input border border-border text-xs font-mono text-foreground uppercase">
                <MdWorkOutline className="text-primary text-sm" />
                {job.jobType ? t(`enums.jobType.${job.jobType}`) : ""}
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-input border border-border text-xs font-mono text-foreground uppercase">
                <MdAccessTime className="text-primary text-sm" />
                {t(`enums.experienceLevel.${job.experienceLevel}`)}
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-input border border-border text-xs font-mono text-foreground uppercase">
                <MdWorkspacePremium className="text-primary text-sm" />
                {t("jobs.public.yearsExperienceTag", {
                  years: new Intl.NumberFormat(locale).format(
                    job.yearsOfExperience ?? 0,
                  ),
                })}
              </span>
              {salary && (
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-mono font-semibold text-emerald-800 dark:text-emerald-300 uppercase">
                  <MdAttachMoney className="text-sm text-emerald-600 dark:text-emerald-400" />
                  <span dir="ltr">{salary}</span>
                </span>
              )}
            </div>
          </div>

          <div className="shrink-0 flex flex-col gap-3 min-w-40">
            {isOwner ? (
              <>
                <Link
                  href={`/dashboard/company/jobs/${job.id}/applicants`}
                  className="w-full"
                >
                  <Button
                    variant="primary"
                    size="md"
                    fullWidth
                    leftIcon={<MdPeopleOutline className="text-lg" />}
                  >
                    {t("jobs.public.viewApplicants")}
                  </Button>
                </Link>

                <Link
                  href={`/dashboard/company/jobs/${job.id}/edit`}
                  className="w-full"
                >
                  <Button
                    variant="outline"
                    size="md"
                    fullWidth
                    leftIcon={<MdEdit className="text-base" />}
                  >
                    {t("jobs.public.editJob")}
                  </Button>
                </Link>
              </>
            ) : isEmployer ? (
              <div className="px-2 py-2.5 rounded-xl bg-gray-200 dark:bg-input/60 border border-border text-xs text-foreground dark:text-muted-foreground text-center font-medium">
                {t("jobs.public.companyView")}
              </div>
            ) : (
              <>
                <Button
                  variant="primary"
                  size="md"
                  fullWidth
                  rightIcon={<MdArrowForward />}
                  onClick={handleApplyClick}
                >
                  {t("jobs.public.applyNow")}
                </Button>
                <Button
                  variant={isJobSaved(job.id) ? "secondary" : "outline"}
                  size="md"
                  fullWidth
                  leftIcon={
                    isJobSaved(job.id) ? (
                      <MdBookmark className="text-base text-primary" />
                    ) : (
                      <MdBookmarkBorder className="text-base" />
                    )
                  }
                  onClick={() => toggleSave(job, isJobSaved(job.id))}
                  disabled={isPending}
                  title={
                    isJobSaved(job.id)
                      ? t("jobs.public.removeFromSaved")
                      : t("jobs.public.saveJobForLater")
                  }
                  className={
                    isJobSaved(job.id)
                      ? "border-primary/40 text-foreground hover:border-primary"
                      : ""
                  }
                >
                  {isJobSaved(job.id)
                    ? t("jobs.public.saved")
                    : t("jobs.public.saveForLater")}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Content Scroll Area */}
      <div className={`p-6 md:p-8 ${isModal ? "" : "flex-1 overflow-y-auto"}`}>
        <div className="max-w-3xl space-y-8">
          {/* Role Description */}
          <section>
            <h3 className="font-label-technical text-sm text-foreground uppercase tracking-widest font-semibold mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary"></span>
              {t("jobs.public.roleDescription")}
            </h3>
            <p
              dir="auto"
              className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground text-start whitespace-pre-wrap leading-relaxed"
            >
              {job.description || t("jobs.public.noDescription")}
            </p>
          </section>

          {/* Target Machinery Specification */}
          {machineName && (
            <section>
              <h3 className="font-label-technical text-sm text-foreground uppercase tracking-widest font-semibold mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary"></span>
                {t("jobs.public.targetMachinery")}
              </h3>
              <div className="inline-flex items-center gap-3 px-4 py-3 rounded-xl bg-card-hover border border-border">
                <div className="w-8 h-8 rounded-lg bg-input flex items-center justify-center text-primary">
                  <MdPrecisionManufacturing className="text-lg" />
                </div>
                <span
                  dir="auto"
                  className="text-sm font-semibold text-foreground tracking-wide"
                >
                  {machineName}
                </span>
              </div>
            </section>
          )}
          {/*Job Requirements */}
          <section>
            <h3 className="font-label-technical text-sm text-foreground uppercase tracking-widest font-semibold mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary"></span>
              {t("jobs.public.requirementsQualifications")}
            </h3>
            {/* requirements */}
            {job.requirements && job.requirements.length > 0 ? (
              <ul
                dir={dir}
                className="list-disc space-y-2.5 ps-6 marker:text-primary"
              >
                {job.requirements.map((req: string, idx: number) => (
                  <li
                    key={idx}
                    dir="auto"
                    className="ps-1 text-start text-sm text-muted-foreground leading-relaxed"
                  >
                    {req}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                {t("jobs.public.noRequirements")}
              </p>
            )}
          </section>
        </div>
      </div>

      <ApplyModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        jobId={job.id}
        jobTitle={job.title}
        companyName={job.companyName || ""}
      />
    </div>
  );
};
