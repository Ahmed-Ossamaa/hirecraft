'use client';

import { validationErrorMap } from '@/shared/i18n/validation';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/shared/components/ui/Input';
import { Button } from '@/shared/components/ui/Button';
import { Select } from '@/shared/components/ui/Select';
import { useUpdateProfile } from '@/shared/api/generated/users/users';
import { toast } from 'sonner';
import { User, UserGender } from '@/shared/api/generated/model';
import { useAuthStore } from '@/shared/stores/auth-store';
import { AvatarUpload } from './AvatarUpload';
import { FormError } from '@/shared/components/ui/FormError';
import { getApiError } from '@/shared/utils/error';
import { useTranslations, useLocale } from 'next-intl';

const createBasicInfoSchema = (t: (key: string) => string) =>
  z.object({
    firstName: z
      .string()
      .min(2, t('dashboard.profileForm.firstNameRequired'))
      .max(50),
    lastName: z
      .string()
      .min(2, t('dashboard.profileForm.lastNameRequired'))
      .max(50),
    email: z.string().email(t('dashboard.profileForm.invalidEmail')),
    phoneNumber: z.string().max(20).optional().or(z.literal('')),
    dob: z.string().optional().or(z.literal('')),
    gender: z.string().optional().or(z.literal('')),
  });

type BasicInfoFormData = z.infer<ReturnType<typeof createBasicInfoSchema>>;

interface BasicInfoFormProps {
  user: User | null;
}

export const BasicInfoForm: React.FC<BasicInfoFormProps> = ({ user }) => {
  const t = useTranslations();
  const locale = useLocale();
  const dir = locale === 'ar' ? ('rtl' as const) : ('ltr' as const);
  const basicInfoSchema = createBasicInfoSchema(t);
  const updateProfileMutation = useUpdateProfile();
  const setAuth = useAuthStore((s) => s.setAuth);
  const organizationId = useAuthStore((s) => s.organizationId);
  const companyRole = useAuthStore((s) => s.companyRole);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<BasicInfoFormData>({
    resolver: zodResolver(basicInfoSchema, { errorMap: validationErrorMap(t) }),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phoneNumber: user?.phoneNumber || '',
      dob: user?.dob ? user.dob.split('T')[0] : '',
      gender: user?.gender || '',
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phoneNumber: user.phoneNumber || '',
        dob: user.dob ? user.dob.split('T')[0] : '',
        gender: user.gender || '',
      });
    }
  }, [user, reset]);

  const onSubmit = async (data: BasicInfoFormData) => {
    try {
      const response = await updateProfileMutation.mutateAsync({
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          phoneNumber: data.phoneNumber || undefined,
          dob: data.dob ? new Date(data.dob).toISOString() : undefined,
          gender: (data.gender as UserGender) || undefined,
        },
      });

      toast.success(t('dashboard.profileForm.updated'));

      // Update the user in the global store
      if (response && response.data) {
        setAuth(response.data, organizationId, companyRole);
      }

      reset(data);
    } catch (error) {
      setError('root', {
        type: 'manual',
        message: getApiError(error, t('dashboard.profileForm.updateFailed')),
      });
    }
  };

  return (
    <div
      dir={dir}
      className="bg-card p-5 sm:p-6 rounded-2xl border border-border shadow-sm "
    >
      <div className="mb-6">
        <h2 className="text-xl font-headline font-semibold text-foreground mb-1">
          {t('dashboard.profileForm.basicInformation')}
        </h2>
        <p className="text-xs text-muted-foreground">
          {t('dashboard.profileForm.personalDetailsDescription')}
        </p>
      </div>

      <AvatarUpload />

      <form onSubmit={handleSubmit(onSubmit)}>
        <FormError message={errors.root?.message} className="mb-4" />
        <div className="space-y-4 max-w-3xl mx-auto  ">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <Input
              label={t('dashboard.profileForm.firstName')}
              placeholder={t('dashboard.profileForm.firstNamePlaceholder')}
              {...register('firstName')}
              error={errors.firstName?.message}
            />
            <Input
              label={t('dashboard.profileForm.lastName')}
              placeholder={t('dashboard.profileForm.lastNamePlaceholder')}
              {...register('lastName')}
              error={errors.lastName?.message}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <Input
              label={t('dashboard.profileForm.emailAddress')}
              type="email"
              disabled
              className="bg-input/50 text-muted-foreground cursor-not-allowed"
              {...register('email')}
              error={errors.email?.message}
            />

            <Input
              dir={dir}
              label={t('dashboard.profileForm.phoneNumber')}
              type="tel"
              placeholder={t('dashboard.profileForm.phonePlaceholder')}
              {...register('phoneNumber')}
              error={errors.phoneNumber?.message}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <Select
              label={t('dashboard.profileForm.gender')}
              {...register('gender')}
              error={errors.gender?.message}
              options={[
                { label: t('dashboard.profileForm.selectGender'), value: '' },
                { label: t('dashboard.profileForm.male'), value: 'male' },
                { label: t('dashboard.profileForm.female'), value: 'female' },
              ]}
            />
            <Input
              label={t('dashboard.profileForm.dateOfBirth')}
              type="date"
              {...register('dob')}
              error={errors.dob?.message}
            />
          </div>
        </div>

        <div className="mt-8 flex items-center justify-end border-t border-border/50 pt-5">
          <Button
            type="submit"
            disabled={!isDirty || updateProfileMutation.isPending}
          >
            {t('dashboard.profileForm.saveChanges')}
          </Button>
        </div>
      </form>
    </div>
  );
};
