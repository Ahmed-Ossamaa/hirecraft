'use client';

import { validationErrorMap } from '@/shared/i18n/validation';
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Modal } from '@/shared/components/ui/Modal';
import { Button } from '@/shared/components/ui/Button';
import { Textarea } from '@/shared/components/ui/Textarea';
import { FormError } from '@/shared/components/ui/FormError';
import { getApiError } from '@/shared/utils/error';
import { useApplyToJob } from '@/features/applications/api/useApplicationMutations';
import { useTranslations, useLocale } from 'next-intl';

const createApplySchema = (translate: (key: string) => string) =>
  z.object({
    coverLetter: z
      .string()
      .max(2000, translate('jobs.public.coverLetterTooLong'))
      .optional()
      .or(z.literal('')),
  });

type ApplyFormData = z.infer<ReturnType<typeof createApplySchema>>;

interface ApplyModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobId: string;
  jobTitle: string;
  companyName: string;
}

export const ApplyModal: React.FC<ApplyModalProps> = ({
  isOpen,
  onClose,
  jobId,
  jobTitle,
  companyName,
}) => {
  const t = useTranslations();
  const applySchema = createApplySchema(t);
  const applyMutation = useApplyToJob();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ApplyFormData>({
    resolver: zodResolver(applySchema, { errorMap: validationErrorMap(t) }),
    mode: 'onBlur',
    defaultValues: {
      coverLetter: '',
    },
  });

  const onSubmit = async (data: ApplyFormData) => {
    try {
      await applyMutation.mutateAsync({
        data: {
          jobId,
          coverLetter: data.coverLetter || undefined,
        },
      });

      toast.success(t('jobs.public.applicationSubmitted'));

      handleClose();
    } catch (error) {
      setError('root', {
        type: 'manual',
        message: getApiError(error, t('jobs.public.applicationFailed')),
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
      title={t('jobs.public.applyDialogTitle')}
    >
      <div className="mb-6 p-4 bg-primary/5 border border-primary/20 rounded-lg">
        <h3 dir="auto" className="text-sm font-medium text-foreground mb-1">
          {jobTitle}
        </h3>
        <p dir="auto" className="text-xs text-muted-foreground">
          {companyName}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormError message={errors.root?.message} className="mb-2" />

        <Textarea
          label={t('jobs.public.coverLetterOptional')}
          placeholder={t('jobs.public.coverLetterPlaceholder')}
          dir="auto"
          {...register('coverLetter')}
          error={errors.coverLetter?.message}
          rows={5}
        />

        <p className="text-[10px] text-muted-foreground">
          {t('jobs.public.applicationDisclosure')}
        </p>

        <div className="pt-4 flex justify-end gap-3">
          <Button type="button" variant="ghost" onClick={handleClose}>
            {t('jobs.public.cancel')}
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? t('jobs.public.submitting')
              : t('jobs.public.submitApplication')}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
