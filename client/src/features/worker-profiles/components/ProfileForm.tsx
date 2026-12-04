'use client';

import { validationErrorMap } from '@/shared/i18n/validation';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/shared/components/ui/Input';
import { Button } from '@/shared/components/ui/Button';
import { Textarea } from '@/shared/components/ui/Textarea';
import { CountryCitySelect } from '@/shared/components/ui/CountryCitySelect';
import { Select } from '@/shared/components/ui/Select';
import {
  useCreateWorkerProfile,
  useUpdateWorkerProfile,
} from '@/features/worker-profiles/api/useProfileMutations';
import { toast } from 'sonner';
import { WorkerProfile } from '@/shared/api/generated/model';
import { FormError } from '@/shared/components/ui/FormError';
import { getApiError } from '@/shared/utils/error';
import { useTranslations, useLocale } from 'next-intl';

const createProfileSchema = (t: (key: string) => string) =>
  z.object({
    title: z
      .string()
      .min(2, t('dashboard.professionalForm.titleRequired'))
      .max(100),
    lastCompany: z.string().max(100).optional().or(z.literal('')),
    bio: z.string().max(1000).optional().or(z.literal('')),
    country: z.string().min(1, t('dashboard.professionalForm.countryRequired')),
    city: z.string().min(1, t('dashboard.professionalForm.cityRequired')),
    educationLevel: z
      .enum(['HIGH_SCHOOL', 'VOCATIONAL', 'ASSOCIATE', 'BACHELOR', 'OTHER'])
      .optional(),
    educationDetails: z.string().max(200).optional().or(z.literal('')),
  });

type ProfileFormData = z.infer<ReturnType<typeof createProfileSchema>>;

interface ProfileFormProps {
  initialData?: WorkerProfile | null;
  onSuccess?: () => void;
}

export const ProfileForm: React.FC<ProfileFormProps> = ({
  initialData,
  onSuccess,
}) => {
  const t = useTranslations();
  const locale = useLocale();
  const dir = locale === 'ar' ? ('rtl' as const) : ('ltr' as const);
  const profileSchema = createProfileSchema(t);
  const createProfileMutation = useCreateWorkerProfile();
  const updateProfileMutation = useUpdateWorkerProfile();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema, { errorMap: validationErrorMap(t) }),
    mode: 'onBlur',
    defaultValues: {
      title: initialData?.title || '',
      lastCompany: initialData?.lastCompany || '',
      bio: initialData?.bio || '',
      country: initialData?.country || '',
      city: initialData?.city || '',
      educationLevel: initialData?.educationLevel || undefined,
      educationDetails: initialData?.educationDetails || '',
    },
  });

  // Re-initialize if initialData loads after component mount
  useEffect(() => {
    if (initialData) {
      reset({
        title: initialData.title || '',
        lastCompany: initialData.lastCompany || '',
        bio: initialData.bio || '',
        country: initialData.country || '',
        city: initialData.city || '',
        educationLevel: initialData.educationLevel || undefined,
        educationDetails: initialData.educationDetails || '',
      });
    }
  }, [initialData, reset]);

  const country = watch('country');
  const city = watch('city');

  const onSubmit = async (data: ProfileFormData) => {
    try {
      const payload = {
        title: data.title,
        country: data.country,
        city: data.city,
        ...(data.lastCompany ? { lastCompany: data.lastCompany } : {}),
        ...(data.bio ? { bio: data.bio } : {}),
        ...(data.educationLevel ? { educationLevel: data.educationLevel } : {}),
        ...(data.educationDetails
          ? { educationDetails: data.educationDetails }
          : {}),
      };

      if (initialData) {
        await updateProfileMutation.mutateAsync({ data: payload });
        toast.success(t('dashboard.professionalForm.updated'));
      } else {
        await createProfileMutation.mutateAsync({ data: payload });
        toast.success(t('dashboard.professionalForm.created'));
      }

      if (onSuccess) onSuccess();
    } catch (error) {
      setError('root', {
        type: 'manual',
        message: getApiError(error, t('dashboard.professionalForm.saveFailed')),
      });
    }
  };

  return (
    <div
      dir={dir}
      className="w-full bg-card p-5 sm:p-6 rounded-2xl border border-border shadow-sm"
    >
      <h2 className="text-xl font-headline font-semibold text-foreground mb-1">
        {initialData
          ? t('dashboard.professionalForm.editTitle')
          : t('dashboard.professionalForm.createTitle')}
      </h2>
      <p className="text-xs text-muted-foreground mb-6">
        {initialData
          ? t('dashboard.professionalForm.editDescription')
          : t('dashboard.professionalForm.createDescription')}
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormError message={errors.root?.message} className="mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label={t('dashboard.professionalForm.title')}
            placeholder={t('dashboard.professionalForm.titlePlaceholder')}
            {...register('title')}
            error={errors.title?.message}
          />
          <Input
            label={t('dashboard.professionalForm.lastCompany')}
            placeholder={t('dashboard.professionalForm.companyPlaceholder')}
            {...register('lastCompany')}
            error={errors.lastCompany?.message}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CountryCitySelect
            countryLabel={t('dashboard.professionalForm.country')}
            cityLabel={t('dashboard.professionalForm.city')}
            country={country}
            city={city}
            onCountryChange={(val) => {
              setValue('country', val, { shouldValidate: true });
              setValue('city', '', { shouldValidate: true }); // reset city on country change
            }}
            onCityChange={(val) =>
              setValue('city', val, { shouldValidate: true })
            }
            countryError={errors.country?.message}
            cityError={errors.city?.message}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label={t('dashboard.professionalForm.educationLevel')}
            {...register('educationLevel')}
            error={errors.educationLevel?.message}
            options={[
              {
                value: '',
                label: t('dashboard.professionalForm.selectEducation'),
              },
              {
                value: 'HIGH_SCHOOL',
                label: t('dashboard.professionalForm.highSchool'),
              },
              {
                value: 'VOCATIONAL',
                label: t('dashboard.professionalForm.vocational'),
              },
              {
                value: 'ASSOCIATE',
                label: t('dashboard.professionalForm.associate'),
              },
              {
                value: 'BACHELOR',
                label: t('dashboard.professionalForm.bachelor'),
              },
              { value: 'OTHER', label: t('dashboard.professionalForm.other') },
            ]}
          />
          <Input
            label={t('dashboard.professionalForm.educationDetails')}
            placeholder={t('dashboard.professionalForm.educationPlaceholder')}
            {...register('educationDetails')}
            error={errors.educationDetails?.message}
          />
        </div>

        <Textarea
          label={t('dashboard.professionalForm.bio')}
          placeholder={t('dashboard.professionalForm.bioPlaceholder')}
          {...register('bio')}
          error={errors.bio?.message}
          rows={4}
        />

        <div className="pt-2 flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? t('dashboard.professionalForm.saving')
              : t('dashboard.professionalForm.save')}
          </Button>
        </div>
      </form>
    </div>
  );
};
