'use client';

import { validationErrorMap } from '@/shared/i18n/validation';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/shared/components/ui/Modal';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { FormError } from '@/shared/components/ui/FormError';
import { getApiError } from '@/shared/utils/error';
import { useMachineCategoryMutations } from '../../hooks/useMachineMutations';
import { MachineCategory } from '@/shared/api/generated/model';
import { useTranslations } from 'next-intl';

const createMachineCategorySchema = (t: (key: string) => string) =>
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
  });

type MachineCategoryFormData = z.infer<
  ReturnType<typeof createMachineCategorySchema>
>;

interface MachineCategoryFormDialogProps {
  isOpen: boolean;
  category: MachineCategory | null;
  onClose: () => void;
}

export const MachineCategoryFormDialog: React.FC<
  MachineCategoryFormDialogProps
> = ({ isOpen, category, onClose }) => {
  const isEditing = Boolean(category);
  const t = useTranslations();

  const { createMutation, updateMutation } = useMachineCategoryMutations();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<MachineCategoryFormData>({
    resolver: zodResolver(createMachineCategorySchema(t), {
      errorMap: validationErrorMap(t),
    }),
    mode: 'onBlur',
    defaultValues: {
      nameEn: '',
      nameAr: '',
    },
  });

  useEffect(() => {
    if (!isOpen) return;

    reset({
      nameEn: category?.nameEn ?? '',
      nameAr: category?.nameAr ?? '',
    });
  }, [isOpen, category, reset]);

  const onSubmit = async (data: MachineCategoryFormData) => {
    try {
      if (category) {
        await updateMutation.mutateAsync({
          id: category.id,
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
              ? 'machinery.dialog.updateCategoryFailed'
              : 'machinery.dialog.createCategoryFailed',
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
          ? t('machinery.categories.editCategory')
          : t('machinery.categories.addCategory')
      }
      closeOnclick={false}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
        <FormError message={errors.root?.message} className="mb-2" />

        <Input
          label={t('machinery.dialog.categoryNameEn')}
          placeholder={t('machinery.dialog.nameEnPlaceholder')}
          maxLength={100}
          {...register('nameEn')}
          error={errors.nameEn?.message}
        />

        <Input
          label={t('machinery.dialog.categoryNameAr')}
          placeholder={t('machinery.dialog.nameArPlaceholder')}
          maxLength={100}
          {...register('nameAr')}
          error={errors.nameAr?.message}
        />

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="ghost" onClick={handleClose}>
            {t('common.cancel')}
          </Button>

          <Button type="submit" disabled={isSubmitting}>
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
