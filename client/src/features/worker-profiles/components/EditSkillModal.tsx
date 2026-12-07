'use client';

import { validationErrorMap } from '@/shared/i18n/validation';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Modal } from '@/shared/components/ui/Modal';
import { Button } from '@/shared/components/ui/Button';
import { Select } from '@/shared/components/ui/Select';
import { Input } from '@/shared/components/ui/Input';
import { useUpdateMachineSkill } from '@/features/worker-profiles/api/useProfileMutations';
import { WorkerMachineSkill } from '@/shared/api/generated/model';
import { FormError } from '@/shared/components/ui/FormError';
import { getApiError } from '@/shared/utils/error';
import { useTranslations, useLocale } from 'next-intl';

const createEditSkillSchema = (t: (key: string) => string) =>
  z.object({
    experienceLevel: z.enum(['ENTRY_LEVEL', 'SKILLED', 'SENIOR', 'EXPERT']),
    yearsOfExperience: z.coerce
      .number()
      .min(0, t('dashboard.skillModal.nonNegative'))
      .max(60, t('dashboard.skillModal.invalidYears')),
  });

type EditSkillFormData = z.infer<ReturnType<typeof createEditSkillSchema>>;

interface EditSkillModalProps {
  isOpen: boolean;
  onClose: () => void;
  skill: WorkerMachineSkill | null;
}

export const EditSkillModal: React.FC<EditSkillModalProps> = ({
  isOpen,
  onClose,
  skill,
}) => {
  const t = useTranslations();
  const locale = useLocale();
  const dir = locale === 'ar' ? ('rtl' as const) : ('ltr' as const);
  const editSkillSchema = createEditSkillSchema(t);
  const updateSkillMutation = useUpdateMachineSkill();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<
    z.input<ReturnType<typeof createEditSkillSchema>>,
    unknown,
    EditSkillFormData
  >({
    resolver: zodResolver(editSkillSchema, { error: validationErrorMap(t) }),
    mode: 'onBlur',
    defaultValues: {
      experienceLevel: skill?.experienceLevel || 'ENTRY_LEVEL',
      yearsOfExperience: skill?.yearsOfExperience || 0,
    },
  });

  useEffect(() => {
    if (skill && isOpen) {
      reset({
        experienceLevel: skill.experienceLevel as any,
        yearsOfExperience: skill.yearsOfExperience,
      });
    }
  }, [skill, isOpen, reset]);

  const onSubmit = async (data: EditSkillFormData) => {
    if (!skill) return;

    try {
      await updateSkillMutation.mutateAsync({
        skillId: skill.id,
        data: {
          experienceLevel: data.experienceLevel as any,
          yearsOfExperience: data.yearsOfExperience,
        },
      });
      toast.success(t('dashboard.skillModal.updated'));
      reset();
      onClose();
    } catch (error) {
      setError('root', {
        type: 'manual',
        message: getApiError(error, t('dashboard.skillModal.updateFailed')),
      });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('dashboard.skillModal.editTitle')}
    >
      <div dir={dir}>
        {skill && (
          <div className="mb-4 p-3 bg-input border border-border rounded-lg text-sm text-foreground">
            <strong>{t('dashboard.skillModal.machine')}:</strong>{' '}
            {(locale === 'ar' ? skill.machineNameAr : skill.machineNameEn) ||
              skill.machineNameEn ||
              skill.machineId}
            {(skill.categoryNameEn || skill.categoryNameAr) && (
              <span className="text-muted-foreground ms-2">
                (
                {(locale === 'ar'
                  ? skill.categoryNameAr
                  : skill.categoryNameEn) ||
                  skill.categoryNameEn ||
                  skill.categoryNameAr}
                )
              </span>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormError message={errors.root?.message} className="mb-2" />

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
            <Button type="button" variant="ghost" onClick={onClose}>
              {t('dashboard.skillModal.cancel')}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? t('dashboard.skillModal.saving')
                : t('dashboard.skillModal.save')}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};
