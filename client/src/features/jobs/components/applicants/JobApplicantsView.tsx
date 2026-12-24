"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocalizedRouter as useRouter } from "@/shared/i18n/useLocalizedRouter";
import {
  EmployerApplicationResponseDto,
  GetApplicationsForJobTab,
} from "@/shared/api/generated/model";
import {
  useGetApplicationsForJob,
  useGetJobApplicationStats,
} from "@/shared/api/generated/job-applications/job-applications";
import { useGetJobById } from "@/shared/api/generated/jobs/jobs";
import {
  useUpdateApplicationStatus,
  useUpdateApplicationStar,
  useUpdateApplicationArchive,
} from "@/features/jobs/api/useApplicationMutations";
import {
  MdPeople,
  MdSearch,
  MdClose,
  MdPersonOutline,
  MdArrowUpward,
  MdArrowDownward,
  MdStar,
} from "react-icons/md";
import { Tabs } from "@/shared/components/ui/Tabs";
import { TableSkeleton } from "@/shared/components/ui/TableSkeleton";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { Pagination } from "@/shared/components/ui/Pagination";
import { useDebouncedCallback } from "use-debounce";
import { WorkerProfileSlideOver } from "@/features/worker-profiles/components/WorkerProfileSlideOver";
import { ApplicantMetricsCards } from "./ApplicantMetricsCards";
import { ApplicantTableRow } from "./ApplicantTableRow";
import { CoverLetterModal } from "./CoverLetterModal";
import { useTranslations } from "next-intl";

interface JobApplicantsViewProps {
  jobId: string;
}

export const JobApplicantsView: React.FC<JobApplicantsViewProps> = ({
  jobId,
}) => {
  const t = useTranslations();
  const router = useRouter();
  const searchParams = useSearchParams();

  // URL State
  const currentTab =
    (searchParams.get("tab") as GetApplicationsForJobTab) || "ALL";
  const currentSearch = searchParams.get("search") || "";
  const currentOrder = (searchParams.get("order") as "ASC" | "DESC") || "DESC";
  const currentPage = Number(searchParams.get("page")) || 1;

  // Local state
  const [searchValue, setSearchValue] = useState(currentSearch);
  const [previousSearch, setPreviousSearch] = useState(currentSearch);
  const [selectedApplication, setSelectedApplication] =
    useState<EmployerApplicationResponseDto | null>(null);
  const [viewingCoverLetterApp, setViewingCoverLetterApp] =
    useState<EmployerApplicationResponseDto | null>(null);

  if (previousSearch !== currentSearch) {
    setPreviousSearch(currentSearch);
    setSearchValue(currentSearch);
  }

  // Queries
  const {
    data: jobData,
    isLoading: isJobLoading,
    isError: isJobError,
  } = useGetJobById(jobId, {
    query: {
      staleTime: 1000 * 60 * 5,
    },
  });
  const job = jobData?.data;

  const { data: statsData, isLoading: isStatsLoading } =
    useGetJobApplicationStats(jobId);

  const {
    data: applicationsData,
    isLoading: isAppsLoading,
    isError,
    refetch,
  } = useGetApplicationsForJob(jobId, {
    tab: currentTab,
    search: currentSearch || undefined,
    order: currentOrder,
    page: currentPage,
    limit: 10,
  });

  //Mutation Hooks
  const updateStatusMutation = useUpdateApplicationStatus(jobId);
  const updateStarMutation = useUpdateApplicationStar(jobId);
  const updateArchiveMutation = useUpdateApplicationArchive(jobId, currentTab);

  const applications = (applicationsData?.data?.data ||
    []) as EmployerApplicationResponseDto[];
  const totalPages = applicationsData?.data?.totalPages || 1;
  const stats = statsData?.data;
  const [pendingStarIds, setPendingStarIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [pendingStatusIds, setPendingStatusIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [pendingArchiveIds, setPendingArchiveIds] = useState<Set<string>>(
    () => new Set(),
  );

  const handleToggleStar = (id: string, isStarred: boolean) => {
    if (pendingStarIds.has(id)) return;
    setPendingStarIds((current) => new Set(current).add(id));
    updateStarMutation.mutate(
      { id, data: { isStarred } },
      {
        onSettled: () => {
          setPendingStarIds((current) => {
            const next = new Set(current);
            next.delete(id);
            return next;
          });
        },
      },
    );
  };

  const handleStatusChange = (
    id: string,
    newStatus: EmployerApplicationResponseDto["status"],
  ) => {
    if (pendingStatusIds.has(id)) return;
    setPendingStatusIds((current) => new Set(current).add(id));
    updateStatusMutation.mutate(
      { id, data: { status: newStatus } },
      {
        onSettled: () => {
          setPendingStatusIds((current) => {
            const next = new Set(current);
            next.delete(id);
            return next;
          });
        },
      },
    );
  };

  const handleToggleArchive = (id: string, isArchived: boolean) => {
    if (pendingArchiveIds.has(id)) return;
    setPendingArchiveIds((current) => new Set(current).add(id));
    updateArchiveMutation.mutate(
      { id, data: { isArchived } },
      {
        onSettled: () => {
          setPendingArchiveIds((current) => {
            const next = new Set(current);
            next.delete(id);
            return next;
          });
        },
      },
    );
  };

  const updateFilters = (updates: {
    tab?: GetApplicationsForJobTab;
    search?: string;
    order?: "ASC" | "DESC";
    page?: number;
  }) => {
    const params = new URLSearchParams(searchParams.toString());

    if (updates.tab !== undefined) {
      if (updates.tab === "ALL") {
        params.delete("tab");
      } else {
        params.set("tab", updates.tab);
      }
      params.delete("page");
    }

    if (updates.search !== undefined) {
      if (updates.search) {
        params.set("search", updates.search);
      } else {
        params.delete("search");
      }
      params.delete("page");
    }

    if (updates.order !== undefined) {
      if (updates.order === "DESC") {
        params.delete("order");
      } else {
        params.set("order", updates.order);
      }
    }

    if (updates.page !== undefined) {
      if (updates.page > 1) {
        params.set("page", updates.page.toString());
      } else {
        params.delete("page");
      }
    }

    const queryStr = params.toString();
    router.push(queryStr ? `?${queryStr}` : window.location.pathname, {
      scroll: false,
    });
  };

  const debouncedUpdateSearch = useDebouncedCallback((val: string) => {
    updateFilters({ search: val, page: 1 });
  }, 400);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchValue(val);
    debouncedUpdateSearch(val);
  };

  const handleClearSearch = () => {
    setSearchValue("");
    debouncedUpdateSearch.cancel();
    updateFilters({ search: "", page: 1 });
  };

  const handleToggleSort = () => {
    const newOrder = currentOrder === "DESC" ? "ASC" : "DESC";
    updateFilters({ order: newOrder, page: 1 });
  };

  const filterTabs = [
    { id: "ALL", label: t("jobs.applicants.all") },
    { id: "PENDING", label: t("jobs.applicants.pending") },
    { id: "SHORTLISTED", label: t("jobs.applicants.shortlisted") },
    { id: "SCHEDULED", label: t("jobs.applicants.scheduled") },
    { id: "OFFERED", label: t("jobs.applicants.offered") },
    { id: "CLOSED", label: t("jobs.applicants.closed") },
    {
      id: "STARRED",
      label: (
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          {t("jobs.applicants.starred")}{" "}
          <MdStar className="text-amber-400 text-sm shrink-0" />
        </span>
      ),
    },
    { id: "ARCHIVED", label: t("jobs.applicants.archived") },
  ];
  return (
    <div className="flex-1 flex flex-col py-2 w-full max-w-5xl mx-auto space-y-6 mb-5">
      {/* Header */}
      <div className="flex items-center gap-3 pb-2">
        <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
          <MdPeople className="text-xl" />
        </div>
        <div>
          <h1
            dir="auto"
            className="text-2xl font-headline font-semibold text-foreground tracking-tight line-clamp-1"
          >
            {isJobLoading ? (
              <span className="inline-block w-48 h-7 bg-muted/60 animate-pulse rounded align-middle" />
            ) : isJobError || !job ? (
              t("jobs.applicants.genericTitle")
            ) : (
              t("jobs.applicants.title", { jobTitle: job.title })
            )}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {t("jobs.applicants.description")}
          </p>
        </div>
      </div>

      {isJobError ? (
        <div className="bg-card rounded-xl border border-destructive/20 p-8 text-center shadow-sm">
          <p className="text-destructive font-semibold mb-1">
            {t("jobs.applicants.jobNotFound")}
          </p>
          <p className="text-sm text-muted-foreground">
            {t("jobs.applicants.jobNotFoundDescription")}
          </p>
        </div>
      ) : (
        <>
          {/* Analytics Cards */}
          <ApplicantMetricsCards stats={stats} isLoading={isStatsLoading} />

          {/* Filter Tabs & Search */}
          <div className="space-y-4">
            <Tabs
              tabs={filterTabs}
              activeTab={currentTab}
              onTabChange={(id) =>
                updateFilters({ tab: id as GetApplicationsForJobTab })
              }
            />

            {/* Search Bar */}
            <div className="flex items-center gap-3 w-full bg-card p-1.5 rounded-xl border border-border/40 shadow-sm focus-within:border-primary/50 transition-colors">
              <div className="flex items-center flex-1 gap-2 px-3">
                <MdSearch className="text-muted-foreground text-xl shrink-0" />
                <input
                  type="text"
                  aria-label={t("jobs.applicants.searchPlaceholder")}
                  placeholder={t("jobs.applicants.searchPlaceholder")}
                  className="bg-transparent border-none outline-none text-sm w-full py-1.5 text-foreground placeholder:text-muted-foreground"
                  value={searchValue}
                  onChange={handleSearchChange}
                />
                {searchValue && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="text-muted-foreground hover:text-foreground cursor-pointer p-1"
                    aria-label={t("jobs.applicants.clearSearch")}
                  >
                    <MdClose />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Applicants Table */}
          {isAppsLoading ? (
            <TableSkeleton rows={5} />
          ) : isError ? (
            <div className="bg-card rounded-xl border border-border/40 p-10 text-center shadow-sm">
              <p className="text-red-500 font-medium mb-3">
                {t("jobs.applicants.failedToLoad")}
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="text-sm font-medium text-primary hover:underline cursor-pointer"
              >
                {t("jobs.applicants.tryAgain")}
              </button>
            </div>
          ) : applications.length === 0 ? (
            <div className="bg-card rounded-xl border border-border/40 p-10 shadow-sm">
              <EmptyState
                icon={<MdPersonOutline className="text-3xl" />}
                title={
                  currentSearch
                    ? t("jobs.applicants.noMatchingCandidates", {
                        search: currentSearch,
                      })
                    : currentTab === "STARRED"
                      ? t("jobs.applicants.noStarredCandidates")
                      : currentTab === "ARCHIVED"
                        ? t("jobs.applicants.noArchivedApplications")
                        : t("jobs.applicants.noApplicants")
                }
                description={
                  currentSearch
                    ? t("jobs.applicants.changeSearch")
                    : currentTab === "STARRED"
                      ? t("jobs.applicants.starToTrack")
                      : currentTab === "ARCHIVED"
                        ? t("jobs.applicants.archivedHere")
                        : t("jobs.applicants.candidatesAppearHere")
                }
                actionText={
                  currentSearch || currentTab !== "ALL"
                    ? t("jobs.applicants.clearFilters")
                    : undefined
                }
                onAction={
                  currentSearch || currentTab !== "ALL"
                    ? () => {
                        setSearchValue("");
                        debouncedUpdateSearch.cancel();
                        updateFilters({ search: "", tab: "ALL", page: 1 });
                      }
                    : undefined
                }
              />
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border/40 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-start whitespace-nowrap [&_th:first-child]:text-start [&_td:first-child]:text-start [&_th:last-child]:text-end [&_td:last-child]:text-end">
                  <thead className="bg-muted/30 border-b border-border/40 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    <tr>
                      <th className="px-5 py-3 font-medium">
                        {t("jobs.applicants.applicant")}
                      </th>
                      <th className="px-5 py-3 font-medium">
                        {t("jobs.applicants.coverLetter")}
                      </th>
                      <th
                        className="px-5 py-3 font-medium cursor-pointer group hover:text-foreground transition-colors select-none"
                        onClick={handleToggleSort}
                      >
                        <span className="inline-flex items-center">
                          {t("jobs.applicants.appliedAt")}
                          {currentOrder === "ASC" ? (
                            <MdArrowUpward className="inline-block ml-1 text-sm text-primary" />
                          ) : (
                            <MdArrowDownward className="inline-block ml-1 text-sm text-primary" />
                          )}
                        </span>
                      </th>
                      <th className="px-5 py-3 font-medium">
                        {t("jobs.applicants.status")}
                      </th>
                      <th className="px-5 py-3 font-medium text-end pe-6">
                        {t("jobs.applicants.actions")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {applications.map((app) => (
                      <ApplicantTableRow
                        key={app.id}
                        application={app}
                        onSelectApplicant={(selected) =>
                          setSelectedApplication(selected)
                        }
                        onViewCoverLetter={(selected) =>
                          setViewingCoverLetterApp(selected)
                        }
                        onToggleStar={handleToggleStar}
                        onStatusChange={handleStatusChange}
                        onToggleArchive={handleToggleArchive}
                        isStarPending={pendingStarIds.has(app.id)}
                        isStatusPending={pendingStatusIds.has(app.id)}
                        isArchivePending={pendingArchiveIds.has(app.id)}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Pagination */}
          {totalPages >= 1 && (
            <div className="flex justify-center items-center pt-2">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(page) => updateFilters({ page })}
              />
            </div>
          )}
        </>
      )}

      {/* Cover Letter Modal */}
      <CoverLetterModal
        isOpen={!!viewingCoverLetterApp}
        onClose={() => setViewingCoverLetterApp(null)}
        application={viewingCoverLetterApp}
        onViewProfile={() => {
          if (viewingCoverLetterApp) {
            setSelectedApplication(viewingCoverLetterApp);
          }
        }}
      />

      {/* worker Profile SlideOver */}
      <WorkerProfileSlideOver
        isOpen={!!selectedApplication}
        onClose={() => setSelectedApplication(null)}
        workerProfileId={selectedApplication?.workerProfileId ?? null}
        coverLetter={selectedApplication?.coverLetter}
        companyMessaging
      />
    </div>
  );
};
