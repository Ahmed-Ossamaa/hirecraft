'use client';

import { validationErrorMap } from '@/shared/i18n/validation';
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/shared/components/ui/Input';
import { Button } from '@/shared/components/ui/Button';
import { useChangePassword } from '@/shared/api/generated/auth/auth';
import { toast } from 'sonner';
import { FormError } from '@/shared/components/ui/FormError';
import { getApiError } from '@/shared/utils/error';
import { useTranslations, useLocale } from 'next-intl';

const createChangePasswordSchema = (t: (key: string) => string) =>
  z
    .object({
      currentPassword: z
        .string()
        .min(1, t('dashboard.passwordForm.currentRequired')),
      newPassword: z.string().min(6, t('dashboard.passwordForm.minimumLength')),
      confirmPassword: z
        .string()
        .min(1, t('dashboard.passwordForm.confirmationRequired')),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: t('dashboard.passwordForm.passwordMismatch'),
      path: ['confirmPassword'],
    });

type ChangePasswordFormData = z.infer<
  ReturnType<typeof createChangePasswordSchema>
>;

export const ChangePasswordForm: React.FC = () => {
  const t = useTranslations();
  const locale = useLocale();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const changePasswordSchema = createChangePasswordSchema(t);
  const changePasswordMutation = useChangePassword();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema, {
      errorMap: validationErrorMap(t),
    }),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: ChangePasswordFormData) => {
    try {
      await changePasswordMutation.mutateAsync({
        data: {
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
        },
      });

      toast.success(t('dashboard.passwordForm.changed'));
      reset(); // Clear the form
    } catch (error) {
      setError('root', {
        type: 'manual',
        message: getApiError(error, t('dashboard.passwordForm.changeFailed')),
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      dir={dir}
      className="bg-card p-5 sm:p-6 rounded-2xl border border-border shadow-sm w-full"
    >
      <div className="mb-6">
        <h2 className="text-xl font-headline font-semibold text-foreground mb-1">
          {t('dashboard.passwordForm.title')}
        </h2>
        <p className="text-xs text-muted-foreground">
          {t('dashboard.passwordForm.description')}
        </p>
      </div>

      <div className="space-y-4 max-w-2xl mx-auto">
        <Input
          label={t('dashboard.passwordForm.currentPassword')}
          type="password"
          placeholder={t('dashboard.passwordForm.currentPlaceholder')}
          {...register('currentPassword')}
          error={errors.currentPassword?.message}
        />

        <div className="pt-2">
          <Input
            label={t('dashboard.passwordForm.newPassword')}
            type="password"
            placeholder={t('dashboard.passwordForm.newPlaceholder')}
            {...register('newPassword')}
            error={errors.newPassword?.message}
          />
        </div>

        <Input
          label={t('dashboard.passwordForm.confirmPassword')}
          type="password"
          placeholder={t('dashboard.passwordForm.confirmPlaceholder')}
          {...register('confirmPassword')}
          error={errors.confirmPassword?.message}
        />
      </div>

      <FormError message={errors.root?.message} className="mt-4" />

      <div className="mt-8 flex items-center justify-end border-t border-border/50 pt-5">
        <Button type="submit" disabled={changePasswordMutation.isPending}>
          {t('dashboard.passwordForm.submit')}
        </Button>
      </div>
    </form>
  );
};
