'use client';

import { validationErrorMap } from '@/shared/i18n/validation';
import React, { useEffect, useRef } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/shared/components/ui/Input';
import { Button } from '@/shared/components/ui/Button';
import { Textarea } from '@/shared/components/ui/Textarea';
import { Select } from '@/shared/components/ui/Select';
import {
  useCreateJob,
  useUpdateJob,
} from '@/features/jobs/api/useJobMutations';
import { useGetMachines } from '@/shared/api/generated/machines/machines';
import { useGetMachineCategories } from '@/shared/api/generated/machine-categories/machine-categories';
import { Machine, MachineCategory, Job } from '@/shared/api/generated/model';
import { toast } from 'sonner';
import { useLocalizedRouter as useRouter } from '@/shared/i18n/useLocalizedRouter';
import { MdAdd, MdDeleteOutline } from 'react-icons/md';
import { FormError } from '@/shared/components/ui/FormError';
import { getApiError } from '@/shared/utils/error';
import { CountryCitySelect } from '@/shared/components/ui/CountryCitySelect';
import { useTranslations, useLocale } from 'next-intl';
import { getLocalizedField } from '@/shared/i18n/getLocalizedField';

const createJobSchema = (t: (key: string) => string) =>
  z
    .object({
      title: z.string().min(3, t('common.validation.titleMinimum')).max(255),
      description: z
        .string()
        .min(10, t('common.validation.descriptionMinimum')),
      categoryId: z
        .string()
        .min(1, t('common.validation.machineCategoryRequired')),
      machineId: z.string().min(1, t('common.validation.machineRequired')),
      experienceLevel: z.enum(['ENTRY_LEVEL', 'SKILLED', 'SENIOR', 'EXPERT']),
      jobType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT']),
      country: z
        .string()
        .min(1, t('common.validation.countryRequired'))
        .max(100),
      city: z.string().min(1, t('common.validation.cityRequired')).max(100),
      yearsOfExperience: z.coerce.number().min(0).max(50).optional(),
      minimumSalary: z.preprocess(
        (value) =>
          value === '' || value === undefined ? undefined : Number(value),
        z.number().finite().min(0).optional(),
      ),
      maximumSalary: z.preprocess(
        (value) =>
          value === '' || value === undefined ? undefined : Number(value),
        z.number().finite().min(0).optional(),
      ),
      currency: z.string().trim().max(5).optional().or(z.literal('')),
      requirements: z
        .array(
          z.object({
            value: z
              .string()
              .min(1, t('common.validation.requirementRequired')),
          }),
        )
        .optional(),
    })
    .superRefine((data, ctx) => {
      if (
        (data.minimumSalary === undefined) !==
        (data.maximumSalary === undefined)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path:
            data.minimumSalary === undefined
              ? ['minimumSalary']
              : ['maximumSalary'],
          message: t('jobs.extra.enterBothMinimumAndMaximumSalary'),
        });
      }

      if (
        data.minimumSalary !== undefined &&
        data.maximumSalary !== undefined &&
        data.maximumSalary < data.minimumSalary
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['maximumSalary'],
          message: t('jobs.extra.maximumSalaryMustBeAtLeastTheMinimumSalary'),
        });
      }
    });

type JobFormData = z.infer<ReturnType<typeof createJobSchema>>;

const parseSalaryRange = (salaryRange?: string) => {
  const match = salaryRange?.match(
    /^\s*(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s*$/,
  );

  return match
    ? {
        minimumSalary: Number(match[1]),
        maximumSalary: Number(match[2]),
      }
    : { minimumSalary: undefined, maximumSalary: undefined };
};

export interface JobFormProps {
  initialJob?: Job;
}

export const JobForm: React.FC<JobFormProps> = ({ initialJob }) => {
  const isEdit = Boolean(initialJob);
  const router = useRouter();
  const t = useTranslations();
  const locale = useLocale();
  const createMutation = useCreateJob();
  const updateMutation = useUpdateJob();
  const initialSalary = parseSalaryRange(initialJob?.salaryRange);

  const { data: categoriesRes, isLoading: isLoadingCategories } =
    useGetMachineCategories({ limit: 100 });
  const categories: MachineCategory[] =
    (categoriesRes?.data?.data as any) || [];

  const { data: machinesRes, isLoading: isLoadingMachines } = useGetMachines({
    limit: 100,
  });
  const machines: Machine[] = (machinesRes?.data?.data as any) || [];

  const {
    register,
    control,
    handleSubmit,
    setError,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<
    z.input<ReturnType<typeof createJobSchema>>,
    unknown,
    JobFormData
  >({
    resolver: zodResolver(createJobSchema(t), {
      error: validationErrorMap(t),
    }),
    defaultValues: {
      title: initialJob?.title || '',
      description: initialJob?.description || '',
      categoryId: initialJob?.machineCategoryId || '',
      machineId: initialJob?.machineId || '',
      experienceLevel: (initialJob?.experienceLevel as any) || 'SKILLED',
      jobType: (initialJob?.jobType as any) || 'FULL_TIME',
      country: initialJob?.country || '',
      city: initialJob?.city || '',
      minimumSalary: initialSalary.minimumSalary,
      maximumSalary: initialSalary.maximumSalary,
      currency: initialJob?.salaryCurrency || '',
      yearsOfExperience: initialJob?.yearsOfExperience ?? 0,
      requirements:
        initialJob?.requirements && initialJob.requirements.length > 0
          ? initialJob.requirements.map((r) => ({ value: r }))
          : [{ value: '' }],
    },
  });

  const selectedCategoryId = watch('categoryId');
  const filteredMachines = selectedCategoryId
    ? machines.filter((m) => m.categoryId === selectedCategoryId)
    : machines;

  const isFirstRender = useRef(true);
  const prevCategoryIdRef = useRef(initialJob?.machineCategoryId || '');

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (prevCategoryIdRef.current !== selectedCategoryId) {
      prevCategoryIdRef.current = selectedCategoryId;
      const currentMachineId = watch('machineId');
      if (currentMachineId) {
        const isStillValid = machines.some(
          (m) =>
            m.id === currentMachineId && m.categoryId === selectedCategoryId,
        );
        if (!isStillValid) {
          setValue('machineId', '');
        }
      }
    }
  }, [selectedCategoryId, machines, setValue, watch]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'requirements',
  });

  const onSubmit = async (data: JobFormData) => {
    try {
      // Find category ID based on selected machine
      const selectedMachine = machines.find((m) => m.id === data.machineId);
      if (!selectedMachine) {
        toast.error(t('jobs.extra.invalidMachineSelected'));
        return;
      }

      const payload = {
        title: data.title,
        description: data.description,
        machineId: data.machineId,
        machineCategoryId: selectedMachine.categoryId,
        experienceLevel: data.experienceLevel,
        jobType: data.jobType,
        country: data.country,
        city: data.city,
        ...(data.yearsOfExperience !== undefined
          ? { yearsOfExperience: data.yearsOfExperience }
          : {}),
        ...(data.minimumSalary !== undefined && data.maximumSalary !== undefined
          ? {
              minimumSalary: data.minimumSalary,
              maximumSalary: data.maximumSalary,
            }
          : {}),
        ...(data.currency ? { currency: data.currency } : {}),
        requirements:
          data.requirements?.map((r) => r.value).filter(Boolean) || [],
      };

      if (isEdit && initialJob) {
        await updateMutation.mutateAsync({
          id: initialJob.id,
          data: payload,
        });
        toast.success(t('jobs.toasts.updateSuccess'));
      } else {
        await createMutation.mutateAsync({ data: payload });
        toast.success(t('jobs.toasts.createSuccess'));
      }

      router.push('/dashboard/company/jobs');
    } catch (error) {
      setError('root', {
        type: 'manual',
        message: getApiError(
          error,
          isEdit ? t('jobs.extra.updateFailed') : t('jobs.extra.createFailed'),
        ),
      });
    }
  };

  return (
    <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <FormError message={errors.root?.message} />

        <div className="space-y-4 border-b border-border/60 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="font-headline text-lg font-semibold">
              {t('jobs.form.basicDetailsLabel')}
            </h3>
            {isEdit && initialJob && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-medium">
                  {t('common.status')}:
                </span>
                <span
                  className={`px-2.5 py-0.5 text-[11px] font-semibold rounded-md border tracking-wide ${
                    initialJob.status === 'PUBLISHED'
                      ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                      : initialJob.status === 'DRAFT'
                        ? 'bg-muted text-muted-foreground border-border/60'
                        : 'bg-slate-500/10 text-slate-500 border-slate-500/20'
                  }`}
                >
                  {t('enums.jobStatus.' + initialJob.status)}
                </span>
              </div>
            )}
          </div>

          {isEdit && (
            <p className="text-xs text-muted-foreground bg-muted/30 border border-border/40 rounded-xl p-3">
              {t('jobs.editPage.statusTransitions')}
            </p>
          )}

          <div className="space-y-1">
            <label className="text-sm font-medium text-foreground">
              {t('jobs.form.titleLabel')}
            </label>
            <Input
              {...register('title')}
              placeholder={t('jobs.form.titlePlaceholder')}
              className={errors.title ? 'border-red-500' : ''}
            />
            {errors.title && (
              <p className="text-xs text-red-500 mt-1">
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-foreground">
              {t('jobs.form.descriptionLabel')}
            </label>
            <Textarea
              {...register('description')}
              placeholder={t('jobs.form.descriptionPlaceholder')}
              rows={4}
              className={errors.description ? 'border-red-500' : ''}
            />
            {errors.description && (
              <p className="text-xs text-red-500 mt-1">
                {errors.description.message}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4 border-b border-border/60 pb-6">
          <h3 className="font-headline text-lg font-semibold">
            {t('jobs.details.experience')}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label={t('jobs.form.categoryLabel')}
              {...register('categoryId')}
              error={errors.categoryId?.message}
              options={
                isLoadingCategories
                  ? [{ value: '', label: t('common.loading') }]
                  : [
                      { value: '', label: t('jobs.form.categoryPlaceholder') },
                      ...categories.map((c) => ({
                        value: c.id,
                        label: getLocalizedField(c, 'name', locale) || c.nameEn,
                      })),
                    ]
              }
            />

            <Select
              label={t('jobs.form.machineLabel')}
              {...register('machineId')}
              error={errors.machineId?.message}
              disabled={!selectedCategoryId}
              options={
                isLoadingMachines
                  ? [{ value: '', label: t('common.loading') }]
                  : [
                      { value: '', label: t('jobs.form.machinePlaceholder') },
                      ...filteredMachines.map((m) => ({
                        value: m.id,
                        label: getLocalizedField(m, 'name', locale) || m.nameEn,
                      })),
                    ]
              }
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label={t('jobs.form.experienceLabel')}
              {...register('experienceLevel')}
              error={errors.experienceLevel?.message}
              options={[
                {
                  value: 'ENTRY_LEVEL',
                  label: t('enums.experienceLevel.ENTRY_LEVEL'),
                },
                { value: 'SKILLED', label: t('enums.experienceLevel.SKILLED') },
                { value: 'SENIOR', label: t('enums.experienceLevel.SENIOR') },
                { value: 'EXPERT', label: t('enums.experienceLevel.EXPERT') },
              ]}
            />

            <Select
              label={t('jobs.form.jobTypeLabel')}
              {...register('jobType')}
              error={errors.jobType?.message}
              options={[
                { value: 'FULL_TIME', label: t('enums.jobType.FULL_TIME') },
                { value: 'PART_TIME', label: t('enums.jobType.PART_TIME') },
                { value: 'CONTRACT', label: t('enums.jobType.CONTRACT') },
              ]}
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-foreground">
              {t('jobs.form.yearsExpLabel')}
            </label>
            <Input
              {...register('yearsOfExperience')}
              type="number"
              min="0"
              placeholder={t('jobs.form.yearsExpPlaceholder')}
              className={errors.yearsOfExperience ? 'border-red-500' : ''}
            />
            {errors.yearsOfExperience && (
              <p className="text-xs text-red-500 mt-1">
                {errors.yearsOfExperience.message}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4 border-b border-border/60 pb-6">
          <h3 className="font-headline text-lg font-semibold">
            {t('jobs.form.locationCompensationLabel')}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CountryCitySelect
              country={watch('country')}
              city={watch('city')}
              onCountryChange={(val) => {
                setValue('country', val, { shouldValidate: true });
                setValue('city', '', { shouldValidate: true });
              }}
              onCityChange={(val) =>
                setValue('city', val, { shouldValidate: true })
              }
              countryLabel={t('jobs.form.countryLabel')}
              cityLabel={t('jobs.form.cityLabel')}
              allCountriesOptionLabel={t('common.allCountries')}
              allCitiesOptionLabel={t('common.allCities')}
              countryError={errors.country?.message}
              cityError={errors.city?.message}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground">
                {t('jobs.form.minSalaryLabel')}
              </label>
              <Input
                {...register('minimumSalary')}
                type="number"
                min="0"
                step="any"
                placeholder={t('jobs.form.minSalaryPlaceholder')}
                className={errors.minimumSalary ? 'border-red-500' : ''}
              />
              {errors.minimumSalary && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.minimumSalary.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground">
                {t('jobs.form.maxSalaryLabel')}
              </label>
              <Input
                {...register('maximumSalary')}
                type="number"
                min="0"
                step="any"
                placeholder={t('jobs.form.maxSalaryPlaceholder')}
                className={errors.maximumSalary ? 'border-red-500' : ''}
              />
              {errors.maximumSalary && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.maximumSalary.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground">
                {t('jobs.form.currencyLabel')}
              </label>
              <Input
                {...register('currency')}
                maxLength={5}
                placeholder={t('jobs.form.currencyPlaceholder')}
                className={errors.currency ? 'border-red-500' : ''}
              />
              {errors.currency && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.currency.message}
                </p>
              )}
            </div>
          </div>
          {initialJob?.salaryRange &&
            initialSalary.minimumSalary === undefined && (
              <p className="text-xs text-muted-foreground">
                {t(
                  'jobs.extra.theExistingSalaryRangeCouldNotBeSplitIntoNumericValuesEnterBothBoundsToReplaceIt',
                )}
              </p>
            )}
        </div>

        <div className="space-y-4 pb-4">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-lg font-semibold">
              {t('jobs.form.requirementsTitle')}
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ value: '' })}
              className="gap-1.5"
              leftIcon={<MdAdd />}
            >
              {t('jobs.form.addRequirement')}
            </Button>
          </div>

          <div className="space-y-3">
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-start gap-2">
                <div className="flex-1 space-y-1">
                  <Input
                    {...register(`requirements.${index}.value` as const)}
                    placeholder={t('jobs.form.requirementPlaceholder')}
                    className={
                      errors.requirements?.[index]?.value
                        ? 'border-red-500'
                        : ''
                    }
                  />
                  {errors.requirements?.[index]?.value && (
                    <p className="text-xs text-red-500">
                      {errors.requirements[index]?.value?.message}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  title={t('jobs.form.deleteRequirement')}
                  aria-label={t('jobs.form.deleteRequirement')}
                  onClick={() => remove(index)}
                  className="w-10 h-10 shrink-0 flex items-center justify-center rounded-xl text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                >
                  <MdDeleteOutline className="text-xl" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 flex justify-end gap-3 border-t border-border/60">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? isEdit
                ? t('jobs.form.savingButton')
                : t('jobs.form.savingButton')
              : isEdit
                ? t('common.save')
                : t('jobs.form.publishButton')}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default JobForm;
