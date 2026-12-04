'use client';

import { validationErrorMap } from '@/shared/i18n/validation';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/shared/components/ui/Modal';
import { Button } from '@/shared/components/ui/Button';
import { Select } from '@/shared/components/ui/Select';
import { Input } from '@/shared/components/ui/Input';
import { FormError } from '@/shared/components/ui/FormError';
import { getApiError } from '@/shared/utils/error';

import { useGetMachineCategories } from '@/shared/api/generated/machine-categories/machine-categories';
import { useMachineMutations } from '../../hooks/useMachineMutations';
import type { Machine, MachineCategory } from '@/shared/api/generated/model';
import { useTranslations, useLocale } from 'next-intl';
import { getLocalizedField } from '@/shared/i18n/getLocalizedField';

const createMachineSchema = (t: (key: string) => string) =>
  z.object({
    nameEn: z
      .string()
      .trim()
      .min(1, t('common.validation.englishNameRequired'))
      .max(100, t('common.validation.nameTooLong')),

    nameAr: z
      .string()
      .trim()
      .min(1, t('common.validation.arabicNameRequired'))
      .max(100, t('common.validation.nameTooLong')),

    categoryId: z.string().min(1, t('common.validation.categoryRequired')),
  });

type MachineFormData = z.infer<ReturnType<typeof createMachineSchema>>;

interface MachineFormDialogProps {
  isOpen: boolean;
  machine: Machine | null;
  onClose: () => void;
}

export const MachineFormDialog: React.FC<MachineFormDialogProps> = ({
  isOpen,
  machine,
  onClose,
}) => {
  const isEditing = Boolean(machine);
  const t = useTranslations();
  const locale = useLocale();

  const { createMutation, updateMutation } = useMachineMutations();

  const { data: categoriesResponse, isLoading: isLoadingCategories } =
    useGetMachineCategories({
      page: 1,
      limit: 100,
    });

  const categories: MachineCategory[] = categoriesResponse?.data?.data ?? [];

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<MachineFormData>({
    resolver: zodResolver(createMachineSchema(t), {
      errorMap: validationErrorMap(t),
    }),
    mode: 'onBlur',
    defaultValues: {
      nameEn: '',
      nameAr: '',
      categoryId: '',
    },
  });

  useEffect(() => {
    if (!isOpen) return;

    reset({
      nameEn: machine?.nameEn ?? '',
      nameAr: machine?.nameAr ?? '',
      categoryId: machine?.categoryId ?? '',
    });
  }, [isOpen, machine, reset]);

  const onSubmit = async (data: MachineFormData) => {
    try {
      if (machine) {
        await updateMutation.mutateAsync({
          id: machine.id,
          data,
        });
      } else {
        await createMutation.mutateAsync({ data });
      }

      reset();
      onClose();
    } catch (error) {
      setError('root', {
        type: 'manual',
        message: getApiError(
          error,
          t(
            isEditing
              ? 'machinery.dialog.updateMachineFailed'
              : 'machinery.dialog.createMachineFailed',
          ),
        ),
      });
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={
        isEditing
          ? t('machinery.machines.editMachine')
          : t('machinery.machines.addMachine')
      }
      closeOnclick={false}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
        <FormError message={errors.root?.message} className="mb-2" />

        <Input
          label={t('machinery.dialog.machineNameEn')}
          placeholder={t('machinery.dialog.nameEnPlaceholder')}
          maxLength={100}
          {...register('nameEn')}
          error={errors.nameEn?.message}
        />

        <Input
          label={t('machinery.dialog.machineNameAr')}
          placeholder={t('machinery.dialog.nameArPlaceholder')}
          maxLength={100}
          {...register('nameAr')}
          error={errors.nameAr?.message}
        />

        <Select
          label={t('machinery.dialog.selectCategory')}
          {...register('categoryId')}
          error={errors.categoryId?.message}
          options={[
            {
              value: '',
              label: isLoadingCategories
                ? t('common.loading')
                : t('machinery.dialog.categoryPlaceholder'),
            },
            ...categories.map((category) => ({
              value: category.id,
              label: `${getLocalizedField(category, 'name', locale) || category.nameEn} (${locale === 'ar' ? category.nameEn : category.nameAr})`,
            })),
          ]}
        />

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="ghost" onClick={handleClose}>
            {t('common.cancel')}
          </Button>

          <Button type="submit" disabled={isSubmitting || isLoadingCategories}>
            {isSubmitting
              ? t('common.saving')
              : isEditing
                ? t('machinery.dialog.saveChanges')
                : t('machinery.dialog.create')}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
