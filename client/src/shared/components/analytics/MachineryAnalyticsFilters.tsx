'use client';

import type { Machine, MachineCategory } from '@/shared/api/generated/model';
import { Select } from '@/shared/components/ui/Select';
import { useTranslations, useLocale } from 'next-intl';
import { getLocalizedField } from '@/shared/i18n/getLocalizedField';

interface MachineryAnalyticsFiltersProps {
  categories: MachineCategory[];
  machines: Machine[];
  isLoading?: boolean;
  selectedCategoryId: string;
  selectedMachineId: string;
  onCategoryChange: (categoryId: string) => void;
  onMachineChange: (machineId: string) => void;
}

export function MachineryAnalyticsFilters({
  categories,
  machines,
  isLoading = false,
  selectedCategoryId,
  selectedMachineId,
  onCategoryChange,
  onMachineChange,
}: MachineryAnalyticsFiltersProps) {
  const t = useTranslations();
  const locale = useLocale();
  const filteredMachines = selectedCategoryId
    ? machines.filter((machine) => machine.categoryId === selectedCategoryId)
    : machines;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Select
        label={t('marketAnalytics.filters.category')}
        value={selectedCategoryId}
        onChange={(event) => onCategoryChange(event.target.value)}
        disabled={isLoading}
        options={[
          { label: t('marketAnalytics.filters.allCategories'), value: '' },
          ...categories.map((category) => ({
            label: getLocalizedField(category, 'name', locale),
            value: category.id,
          })),
        ]}
      />
      <Select
        label={t('marketAnalytics.filters.machine')}
        value={selectedMachineId}
        onChange={(event) => onMachineChange(event.target.value)}
        disabled={isLoading || filteredMachines.length === 0}
        options={[
          { label: t('marketAnalytics.filters.topMachines'), value: '' },
          ...filteredMachines.map((machine) => ({
            label: getLocalizedField(machine, 'name', locale),
            value: machine.id,
          })),
        ]}
      />
    </div>
  );
}
