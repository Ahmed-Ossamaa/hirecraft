"use client";

import React, { useCallback, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalizedRouter as useRouter } from "@/shared/i18n/useLocalizedRouter";
import { toast } from "sonner";
import {
  useGetSavedJobs,
  useSaveJob as useOrvalSaveJob,
  useUnsaveJob as useOrvalUnsaveJob,
  getGetSavedJobsQueryKey,
} from "@/shared/api/generated/saved-jobs/saved-jobs";
import { useAuthStore } from "@/shared/stores/auth-store";
import { getApiError } from "@/shared/utils/error";
import type {
  GetSavedJobsParams,
  Job,
  SavedJobResponseDto,
} from "@/shared/api/generated/model";
import { useTranslations } from "next-intl";

export const useSavedJobs = (params?: GetSavedJobsParams) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userType = useAuthStore((s) => s.user?.userType);

  const query = useGetSavedJobs(params, {
    query: {
      enabled: isAuthenticated && userType === "CANDIDATE",
    },
  });

  const savedJobs: SavedJobResponseDto[] = useMemo(() => {
    return query.data?.data?.data || [];
  }, [query.data]);

  const total = query.data?.data?.total || 0;
  const page = query.data?.data?.page || 1;
  const totalPages = query.data?.data?.totalPages || 1;

  const savedJobIdSet = useMemo(() => {
    return new Set(savedJobs.map((item) => item.jobId));
  }, [savedJobs]);

  const isJobSaved = useCallback(
    (jobId?: string) => {
      if (!jobId) return false;
      return savedJobIdSet.has(jobId);
    },
    [savedJobIdSet],
  );

  return {
    ...query,
    savedJobs,
    total,
    page,
    totalPages,
    isJobSaved,
  };
};

export const useToggleSaveJob = () => {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  const saveMutation = useOrvalSaveJob();
  const unsaveMutation = useOrvalUnsaveJob();

  const isPending = saveMutation.isPending || unsaveMutation.isPending;

  const unsaveJob = useCallback(
    async (jobId: string) => {
      if (!isAuthenticated) {
        toast.error(t("jobs.public.loginToManageSaved"));
        router.push("/auth");
        return;
      }

      const queryKey = getGetSavedJobsQueryKey();
      await queryClient.cancelQueries({ queryKey });

      const previousSavedQueries = queryClient.getQueriesData({ queryKey });

      // Optimistic Unsave across cached queries
      queryClient.setQueriesData({ queryKey }, (old: any) => {
        if (!old) return old;
        if (old.data?.data && Array.isArray(old.data.data)) {
          const nextList = old.data.data.filter(
            (item: SavedJobResponseDto) => item.jobId !== jobId,
          );
          const nextTotal = Math.max(
            0,
            (old.data.total ?? old.data.data.length) - 1,
          );
          const limit = old.data.limit || 10;
          return {
            ...old,
            data: {
              ...old.data,
              data: nextList,
              total: nextTotal,
              totalPages: Math.max(1, Math.ceil(nextTotal / limit)),
            },
          };
        }
        if (Array.isArray(old.data)) {
          return {
            ...old,
            data: old.data.filter(
              (item: SavedJobResponseDto) => item.jobId !== jobId,
            ),
            total: Math.max(0, (old.total ?? old.data.length) - 1),
          };
        }
        if (Array.isArray(old)) {
          return old.filter(
            (item: SavedJobResponseDto) => item.jobId !== jobId,
          );
        }
        return old;
      });

      unsaveMutation.mutate(
        { jobId },
        {
          onSuccess: () => {
            toast.success(t("jobs.public.removedFromSaved"));
            queryClient.invalidateQueries({ queryKey });
          },
          onError: (err) => {
            previousSavedQueries.forEach(([key, oldData]) => {
              queryClient.setQueryData(key, oldData);
            });
            toast.error(getApiError(err, t("jobs.public.removeSavedFailed")));
          },
        },
      );
    },
    [isAuthenticated, queryClient, router, unsaveMutation, t],
  );

  const toggleSave = useCallback(
    async (job: Job, currentlySaved: boolean) => {
      if (!isAuthenticated) {
        toast.error(t("jobs.public.loginToSave"));
        router.push("/auth");
        return;
      }

      if (currentlySaved) {
        return unsaveJob(job.id);
      }

      const queryKey = getGetSavedJobsQueryKey();
      await queryClient.cancelQueries({ queryKey });

      const previousSavedQueries = queryClient.getQueriesData({ queryKey });

      // Optimistic Save across cached queries
      const optimisticEntry: SavedJobResponseDto = {
        id: `temp-${Date.now()}`,
        userId: user?.id || "",
        jobId: job.id,
        createdAt: new Date().toISOString(),
        job,
      };

      queryClient.setQueriesData({ queryKey }, (old: any) => {
        if (!old?.data) return old;
        const prevList = old.data.data || [];
        return {
          ...old,
          data: {
            ...old.data,
            data: [optimisticEntry, ...prevList],
            total: (old.data.total || 0) + 1,
          },
        };
      });

      saveMutation.mutate(
        { jobId: job.id },
        {
          onSuccess: () => {
            toast.success(t("jobs.public.savedForLaterToast"));
            queryClient.invalidateQueries({ queryKey });
          },
          onError: (err) => {
            previousSavedQueries.forEach(([key, oldData]) => {
              queryClient.setQueryData(key, oldData);
            });
            toast.error(getApiError(err, t("jobs.public.saveJobFailed")));
          },
        },
      );
    },
    [isAuthenticated, user, queryClient, router, saveMutation, unsaveJob, t],
  );

  return {
    toggleSave,
    unsaveJob,
    isPending,
  };
};
