'use client';

import { useTranslations } from 'next-intl';
import { getGetMachinesQueryKey } from '@/shared/api/generated/machines/machines';
import {
  useCreateMachine,
  useDeleteMachine,
  useUpdateMachine,
} from '@/shared/api/generated/admin-machines/admin-machines';
import { getGetMachineCategoriesQueryKey } from '@/shared/api/generated/machine-categories/machine-categories';
import {
  useCreateMachineCategory,
  useDeleteMachineCategory,
  useUpdateMachineCategory,
} from '@/shared/api/generated/admin-machine-categories/admin-machine-categories';
import { getApiError } from '@/shared/utils/error';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export function useMachineMutations() {
  const t = useTranslations();
  const queryClient = useQueryClient();

  const invalidateMachines = () =>
    queryClient.invalidateQueries({
      queryKey: getGetMachinesQueryKey(),
    });

  const createMutation = useCreateMachine({
    mutation: {
      onSuccess: () => {
        toast.success(t('admin.ui.machineCreatedSuccessfully'));
        invalidateMachines();
      },
    },
  });

  const updateMutation = useUpdateMachine({
    mutation: {
      onSuccess: () => {
        toast.success(t('admin.ui.machineUpdatedSuccessfully'));
        invalidateMachines();
      },
    },
  });

  const deleteMutation = useDeleteMachine({
    mutation: {
      onSuccess: () => {
        toast.success(t('admin.ui.machineDeletedSuccessfully'));
        invalidateMachines();
      },
      onError: (err) => {
        handleError(err, t('admin.ui.machineDeleteFailed'));
      },
    },
  });

  return {
    createMutation,
    updateMutation,
    deleteMutation,
  };
}

export function useMachineCategoryMutations() {
  const t = useTranslations();
  const queryClient = useQueryClient();

  const invalidateCategories = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: getGetMachineCategoriesQueryKey(),
      }),
      queryClient.invalidateQueries({
        queryKey: getGetMachinesQueryKey(),
      }),
    ]);
  };

  const createMutation = useCreateMachineCategory({
    mutation: {
      onSuccess: async () => {
        toast.success(t('admin.ui.machineCategoryCreatedSuccessfully'));
        await invalidateCategories();
      },
    },
  });

  const updateMutation = useUpdateMachineCategory({
    mutation: {
      onSuccess: async () => {
        toast.success(t('admin.ui.machineCategoryUpdatedSuccessfully'));
        await invalidateCategories();
      },
    },
  });

  const deleteMutation = useDeleteMachineCategory({
    mutation: {
      onSuccess: async () => {
        toast.success(t('admin.ui.machineCategoryDeletedSuccessfully'));
        await invalidateCategories();
      },
      onError: (err) => {
        handleError(err, t('admin.ui.categoryDeleteFailed'));
      },
    },
  });

  return {
    createMutation,
    updateMutation,
    deleteMutation,
  };
}

const handleError = (error: unknown, message: string) => {
  toast.error(getApiError(error, message));
};
