'use client';

import { validationErrorMap } from '@/shared/i18n/validation';
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/shared/components/ui/Modal';
import { Button } from '@/shared/components/ui/Button';
import { Select } from '@/shared/components/ui/Select';
import { Input } from '@/shared/components/ui/Input';
import { useAddMachineSkill } from '@/features/worker-profiles/api/useProfileMutations';
import { useGetMachines } from '@/shared/api/generated/machines/machines';
import { toast } from 'sonner';
import { FormError } from '@/shared/components/ui/FormError';
import { getApiError } from '@/shared/utils/error';

import { Machine } from '@/shared/api/generated/model';
import { useTranslations, useLocale } from 'next-intl';

const createAddSkillSchema = (t: (key: string) => string) =>
  z.object({
    machineId: z.string().min(1, t('dashboard.skillModal.machineRequired')),
    experienceLevel: z.enum(['ENTRY_LEVEL', 'SKILLED', 'SENIOR', 'EXPERT']),
    yearsOfExperience: z.coerce
      .number()
      .min(0, t('dashboard.skillModal.nonNegative'))
      .max(60, t('dashboard.skillModal.invalidYears')),
  });

type AddSkillFormData = z.infer<ReturnType<typeof createAddSkillSchema>>;

interface AddSkillModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddSkillModal: React.FC<AddSkillModalProps> = ({
  isOpen,
  onClose,
}) => {
  const t = useTranslations();
  const locale = useLocale();
  const dir = locale === 'ar' ? ('rtl' as const) : ('ltr' as const);
  const addSkillSchema = createAddSkillSchema(t);
  const addSkillMutation = useAddMachineSkill();

  // Basic fetch of machines for the dropdown
  // later : need search/pagination ().
  // For now, fetching first 100
  const { data: machinesResponse, isLoading: isLoadingMachines } =
    useGetMachines({ limit: 100 });
  const machines: Machine[] = machinesResponse?.data?.data || [];

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<
    z.input<ReturnType<typeof createAddSkillSchema>>,
    unknown,
    AddSkillFormData
  >({
    resolver: zodResolver(addSkillSchema, { error: validationErrorMap(t) }),
    mode: 'onBlur',
    defaultValues: {
      machineId: '',
      experienceLevel: 'ENTRY_LEVEL',
      yearsOfExperience: 0,
    },
  });

  const onSubmit = async (data: AddSkillFormData) => {
    try {
      await addSkillMutation.mutateAsync({
        data: {
          machineId: data.machineId,
          experienceLevel: data.experienceLevel as any,
          yearsOfExperience: data.yearsOfExperience,
        },
      });
      toast.success(t('dashboard.skillModal.added'));
      reset();
      onClose();
    } catch (error) {
      setError('root', {
        type: 'manual',
        message: getApiError(error, t('dashboard.skillModal.addFailed')),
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
      title={t('dashboard.skillModal.addTitle')}
    >
      <div dir={dir}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          <FormError message={errors.root?.message} className="mb-2" />

          <Select
            label={t('dashboard.skillModal.selectMachine')}
            {...register('machineId')}
            error={errors.machineId?.message}
            options={
              isLoadingMachines
                ? [
                    {
                      value: '',
                      label: t('dashboard.skillModal.loadingMachines'),
                    },
                  ]
                : [
                    {
                      value: '',
                      label: t('dashboard.skillModal.selectMachine'),
                    },
                    ...machines.map((m) => ({
                      value: m.id,
                      label:
                        (locale === 'ar' ? m.nameAr : m.nameEn) ||
                        m.nameEn ||
                        m.nameAr,
                    })),
                  ]
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label={t('dashboard.skillModal.experienceLevel')}
              {...register('experienceLevel')}
              error={errors.experienceLevel?.message}
              options={[
                {
                  value: 'ENTRY_LEVEL',
                  label: t('dashboard.skillModal.entryLevel'),
                },
                { value: 'SKILLED', label: t('dashboard.skillModal.skilled') },
                { value: 'SENIOR', label: t('dashboard.skillModal.senior') },
                { value: 'EXPERT', label: t('dashboard.skillModal.expert') },
              ]}
            />

            <Input
              label={t('dashboard.skillModal.years')}
              type="number"
              min={0}
              step={1}
              {...register('yearsOfExperience')}
              error={errors.yearsOfExperience?.message}
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={handleClose}>
              {t('dashboard.skillModal.cancel')}
            </Button>
            <Button type="submit" disabled={isSubmitting || isLoadingMachines}>
              {isSubmitting
                ? t('dashboard.skillModal.adding')
                : t('dashboard.skillModal.add')}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};
