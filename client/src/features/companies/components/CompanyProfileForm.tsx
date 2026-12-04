'use client';

import { validationErrorMap } from '@/shared/i18n/validation';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/shared/components/ui/Input';
import { Button } from '@/shared/components/ui/Button';
import { Textarea } from '@/shared/components/ui/Textarea';
import { Select } from '@/shared/components/ui/Select';
import { useUpdateCompanyProfile } from '@/shared/api/generated/companies/companies';
import { toast } from 'sonner';
import { Company } from '@/shared/api/generated/model';
import { FormError } from '@/shared/components/ui/FormError';
import { getApiError } from '@/shared/utils/error';
import {
  INDUSTRY_SECTOR_OPTIONS,
  COMPANY_SIZE_OPTIONS,
} from '@/shared/constants/employer-options';
import { CountryCitySelect } from '@/shared/components/ui/CountryCitySelect';

import { CompanyImageUpload } from './CompanyImageUpload';

const createCompanySchema = (t: (key: string) => string) =>
  z.object({
    name: z.string().min(2, t('common.validation.companyRequired')).max(100),
    description: z.string().max(1000).optional().or(z.literal('')),
    country: z.string().max(100).optional().or(z.literal('')),
    city: z.string().max(100).optional().or(z.literal('')),
    address: z.string().max(200).optional().or(z.literal('')),
    email: z
      .string()
      .email(t('common.validation.emailInvalid'))
      .optional()
      .or(z.literal('')),
    website: z
      .string()
      .refine(
        (val) => !val || /^(https?:\/\/)?([\w\d-]+\.)+\w{2,}(\/.*)?$/.test(val),
        t('common.validation.websiteInvalid'),
      )
      .optional()
      .or(z.literal('')),
    foundedYear: z.string().optional().or(z.literal('')),
    phone: z.string().max(50).optional().or(z.literal('')),
    specialties: z.string().optional().or(z.literal('')), // user can type comma-separated string, we'll parse to array
    size: z.string().max(50).optional().or(z.literal('')),
    industry: z.string().max(100).optional().or(z.literal('')),
  });

type CompanyFormData = z.infer<ReturnType<typeof createCompanySchema>>;

interface CompanyProfileProps {
  initialData: Company;
  onSuccess?: () => void;
}

export const CompanyProfileForm: React.FC<CompanyProfileProps> = ({
  initialData,
  onSuccess,
}) => {
  const t = useTranslations();
  const updateCompanyMutation = useUpdateCompanyProfile();

  const [logoUrl, setLogoUrl] = useState<string | null>(
    initialData.logoUrl || null,
  );
  const [coverUrl, setCoverUrl] = useState<string | null>(
    initialData.coverUrl || null,
  );

  const {
    register,
    handleSubmit,
    setError,
    watch,
    setValue,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<CompanyFormData>({
    resolver: zodResolver(createCompanySchema(t), {
      errorMap: validationErrorMap(t),
    }),
    mode: 'onBlur',
    defaultValues: {
      name: initialData.name || '',
      description: initialData.description || '',
      country: initialData.country || '',
      city: initialData.city || '',
      address: initialData.address || '',
      email: initialData.email || '',
      website: initialData.website || '',
      foundedYear: initialData.foundedYear
        ? `${initialData.foundedYear}-01-01`
        : '',
      phone: initialData.phone || '',
      specialties: initialData.specialties?.join(', ') || '',
      size: initialData.size || '',
      industry: initialData.industry || '',
    },
  });

  const selectedCountry = watch('country') || '';
  const selectedCity = watch('city') || '';

  const onSubmit = async (data: CompanyFormData) => {
    try {
      const payload = {
        name: data.name,
        ...(data.description ? { description: data.description } : {}),
        ...(data.country ? { country: data.country } : {}),
        ...(data.city ? { city: data.city } : {}),
        ...(data.address ? { address: data.address } : {}),
        ...(data.email ? { email: data.email } : {}),
        ...(data.website
          ? {
              website: data.website.startsWith('http')
                ? data.website
                : `https://${data.website}`,
            }
          : {}),
        ...(data.foundedYear
          ? { foundedYear: new Date(data.foundedYear).getFullYear() }
          : {}),
        ...(data.phone ? { phone: data.phone } : {}),
        ...(data.specialties
          ? {
              specialties: data.specialties
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            }
          : {}),
        ...(data.size ? { size: data.size } : {}),
        ...(data.industry ? { industry: data.industry } : {}),
      };

      await updateCompanyMutation.mutateAsync({ data: payload });
      toast.success(t('companies.public.companyProfileUpdatedSuccessfully'));
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      setError('root', {
        type: 'manual',
        message: getApiError(error, t('companies.public.updateFailed')),
      });
    }
  };

  return (
    <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
      <h3 className="font-headline text-xl font-semibold mb-6">
        {t('companies.public.companyProfile')}
      </h3>

      <CompanyImageUpload
        type="cover"
        currentUrl={coverUrl}
        onSuccess={setCoverUrl}
      />
      <CompanyImageUpload
        type="logo"
        currentUrl={logoUrl}
        onSuccess={setLogoUrl}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <FormError message={errors.root?.message} />

        {/* General Information */}
        <section className="space-y-5">
          <h4 className="text-lg font-medium text-foreground border-b border-border pb-2">
            {t('companies.public.generalInformation')}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={t('companies.public.companyName')}
              {...register('name')}
              placeholder={t('companies.public.eGAcmeCorp')}
              error={errors.name?.message}
            />
            <Select
              label={t('companies.public.industry')}
              {...register('industry')}
              options={[
                { value: '', label: t('companies.public.selectAnIndustry') },
                ...INDUSTRY_SECTOR_OPTIONS.map(({ value, labelKey }) => ({
                  value,
                  label: t(labelKey),
                })),
              ]}
              error={errors.industry?.message}
            />
            <Select
              label={t('companies.public.companySize')}
              {...register('size')}
              options={[
                { value: '', label: t('companies.public.selectCompanySize') },
                ...COMPANY_SIZE_OPTIONS,
              ]}
              error={errors.size?.message}
            />
            <Input
              label={t('companies.public.foundedDate')}
              type="date"
              {...register('foundedYear')}
              error={errors.foundedYear?.message}
            />
            <div className="sm:col-span-2">
              <Input
                label={t('companies.public.specialtiesCommaSeparated')}
                {...register('specialties')}
                placeholder={t(
                  'companies.public.eGCorrugatedCartonPrintingPackagingMachinery',
                )}
                error={errors.specialties?.message}
              />
            </div>
            <div className="sm:col-span-2">
              <Textarea
                label={t('companies.public.companyDescription')}
                {...register('description')}
                placeholder={t(
                  'companies.public.tellCandidatesAboutYourCompanyMissionAndCulture',
                )}
                rows={4}
                error={errors.description?.message}
              />
            </div>
          </div>
        </section>

        {/* Contact Information */}
        <section className="space-y-5">
          <h4 className="text-lg font-medium text-foreground border-b border-border pb-2">
            {t('companies.public.contactInformation')}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={t('companies.public.email')}
              type="email"
              {...register('email')}
              placeholder="e.g. contact@company.com"
              error={errors.email?.message}
            />
            <Input
              label={t('companies.public.phone')}
              {...register('phone')}
              placeholder={t('companies.public.eG15551234567')}
              error={errors.phone?.message}
            />
            <Input
              label={t('companies.public.website')}
              type="text"
              {...register('website')}
              placeholder={t('companies.public.eGCompanyCom')}
              error={errors.website?.message}
            />
          </div>
        </section>

        {/* Location Information */}
        <section className="space-y-5">
          <h4 className="text-lg font-medium text-foreground border-b border-border pb-2">
            {t('companies.public.locationInformation')}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CountryCitySelect
              countryLabel="Country"
              cityLabel="City"
              country={selectedCountry}
              city={selectedCity}
              onCountryChange={(country) =>
                setValue('country', country, { shouldValidate: true })
              }
              onCityChange={(city) =>
                setValue('city', city, { shouldValidate: true })
              }
              countryError={errors.country?.message}
              cityError={errors.city?.message}
            />
            <div className="sm:col-span-2">
              <Input
                label={t('companies.public.address')}
                {...register('address')}
                placeholder={t('companies.public.eG123MainSt')}
                error={errors.address?.message}
              />
            </div>
          </div>
        </section>

        <div className="pt-2">
          <Button
            type="submit"
            disabled={isSubmitting || (!isDirty && !isSubmitting)}
          >
            {isSubmitting
              ? t('companies.public.saving')
              : t('companies.public.saveChanges')}
          </Button>
        </div>
      </form>
    </div>
  );
};
