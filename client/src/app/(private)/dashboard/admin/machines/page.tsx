'use client';

import { MachineCatalog } from '@/features/admin/components/machines/MachineCatalog';
import { MdPrecisionManufacturing } from 'react-icons/md';
import { useTranslations } from 'next-intl';

export default function MachineCatalogPage() {
  const t = useTranslations();

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-primary/10 p-3 text-primary shrink-0">
          <MdPrecisionManufacturing size={24} />
        </div>

        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {t('machinery.title')}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('machinery.subtitle')}
          </p>
        </div>
      </div>

      <MachineCatalog />
    </div>
  );
}
