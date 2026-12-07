'use client';

import { useTranslations } from 'next-intl';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getApiError } from '@/shared/utils/error';
import {
  getGetUsersQueryKey,
  useUpdateUserBanStatus,
} from '@/shared/api/generated/admin-manage-users/admin-manage-users';
import {
  useAdminUpdateJobStatus as useOrvalUpdateJobStatus,
  useDeleteAdminJob as useOrvalDeleteJob,
  getGetAdminJobsQueryKey,
} from '@/shared/api/generated/admin-jobs/admin-jobs';
import type {
  UpdateUserStatusDto,
  UpdateJobStatusDto,
} from '@/shared/api/generated/model';
import { getGetOverviewStatsQueryKey } from '@/shared/api/generated/admin-analytics/admin-analytics';

export function useAdminMutations() {
  const t = useTranslations();
  const queryClient = useQueryClient();

  const invalidateUsers = () =>
    Promise.all([
      queryClient.invalidateQueries({
        queryKey: getGetUsersQueryKey(),
      }),
      queryClient.invalidateQueries({
        queryKey: getGetOverviewStatsQueryKey(),
      }),
    ]);

  const invalidateJobs = () =>
    Promise.all([
      queryClient.invalidateQueries({
        queryKey: getGetAdminJobsQueryKey(),
      }),
      queryClient.invalidateQueries({
        queryKey: getGetOverviewStatsQueryKey(),
      }),
    ]);

  const handleError = (error: unknown, message: string) => {
    toast.error(getApiError(error, message));
  };

  const banUserMutation = useUpdateUserBanStatus({
    mutation: {
      onSuccess: async (_, variables) => {
        toast.success(
          variables.data.isBanned
            ? t('admin.ui.userBanned')
            : t('admin.ui.userUnbanned'),
        );
        await invalidateUsers();
      },
      onError: (error) => handleError(error, t('admin.ui.banFailed')),
    },
  });

  const updateJobStatusMutation = useOrvalUpdateJobStatus({
    mutation: {
      onSuccess: async () => {
        toast.success(t('admin.ui.jobStatusUpdatedSuccessfully'));
        await invalidateJobs();
      },
      onError: (error) => handleError(error, t('admin.ui.jobStatusFailed')),
    },
  });

  const deleteJobMutation = useOrvalDeleteJob({
    mutation: {
      mutationKey: ['deleteJob'],
      onSuccess: async () => {
        toast.success(t('admin.ui.jobDeletedPermanently'));
        await invalidateJobs();
      },
      onError: (error) => handleError(error, t('admin.ui.jobDeleteFailed')),
    },
  });

  return {
    banUser: (id: string, data: UpdateUserStatusDto, onSuccess?: () => void) =>
      banUserMutation.mutate({ id, data }, { onSuccess }),
    isBanningUser: banUserMutation.isPending,

    updateJobStatus: (id: string, data: UpdateJobStatusDto) =>
      updateJobStatusMutation.mutate({ id, data }),
    isUpdatingJobStatus: updateJobStatusMutation.isPending,

    deleteJob: (id: string) => deleteJobMutation.mutate({ id }),
    isDeletingJob: deleteJobMutation.isPending,
  };
}
