'use client';

import { validationErrorMap } from '@/shared/i18n/validation';
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Modal } from '@/shared/components/ui/Modal';
import { Select } from '@/shared/components/ui/Select';
import { useInviteMember } from '@/shared/api/generated/company-members/company-members';
import { toast } from 'sonner';
import { FormError } from '@/shared/components/ui/FormError';
import { getApiError } from '@/shared/utils/error';
import { useTranslations } from 'next-intl';

const createInviteSchema = (t: (key: string) => string) =>
  z.object({
    email: z.string().email(t('common.validation.emailInvalid')),
    firstName: z
      .string()
      .min(2, t('common.validation.firstNameRequired'))
      .max(50),
    lastName: z
      .string()
      .min(2, t('common.validation.lastNameRequired'))
      .max(50),
    role: z.enum(['ADMIN', 'HIRING_MANAGER', 'STAFF'] as const),
  });

type InviteFormData = z.infer<ReturnType<typeof createInviteSchema>>;

interface InviteMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const InviteMemberModal: React.FC<InviteMemberModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const inviteMutation = useInviteMember();
  const t = useTranslations();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<InviteFormData>({
    resolver: zodResolver(createInviteSchema(t), {
      errorMap: validationErrorMap(t),
    }),
    defaultValues: {
      email: '',
      firstName: '',
      lastName: '',
      role: 'HIRING_MANAGER',
    },
  });

  if (!isOpen) return null;

  const handleClose = () => {
    reset();
    onClose();
  };

  const onSubmit = async (data: InviteFormData) => {
    try {
      await inviteMutation.mutateAsync({ data });
      toast.success(t('companies.inviteModal.successToast'));
      handleClose();
      onSuccess();
    } catch (error) {
      setError('root', {
        type: 'manual',
        message: getApiError(error, t('companies.inviteModal.errorToast')),
      });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t('companies.inviteModal.title')}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormError message={errors.root?.message} />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label={t('companies.inviteModal.firstNameLabel')}
            {...register('firstName')}
            placeholder={t('companies.inviteModal.firstNamePlaceholder')}
            error={errors.firstName?.message}
          />
          <Input
            label={t('companies.inviteModal.lastNameLabel')}
            {...register('lastName')}
            placeholder={t('companies.inviteModal.lastNamePlaceholder')}
            error={errors.lastName?.message}
          />
        </div>

        <Input
          label={t('companies.inviteModal.emailLabel')}
          {...register('email')}
          placeholder={t('companies.inviteModal.emailPlaceholder')}
          type="email"
          error={errors.email?.message}
        />

        <Select
          label={t('companies.inviteModal.roleLabel')}
          {...register('role')}
          error={errors.role?.message}
          options={[
            { label: t('companies.roles.admin'), value: 'ADMIN' },
            {
              label: t('companies.roles.hiringManager'),
              value: 'HIRING_MANAGER',
            },
            { label: t('companies.roles.staff'), value: 'STAFF' },
          ]}
        />

        <div className="pt-4 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={handleClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? t('companies.inviteModal.submitting')
              : t('companies.inviteModal.submit')}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
