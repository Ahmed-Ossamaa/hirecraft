'use client';

import { useState } from 'react';
import { MachinesTable } from './MachinesTable';
import { CategoriesTable } from './CategoriesTable';
import { MdCategory, MdPrecisionManufacturing } from 'react-icons/md';
import { Tabs } from '@/shared/components/ui/Tabs';
import { useTranslations } from 'next-intl';

export type MachineCatalogTab = 'machines' | 'categories';

export function MachineCatalog() {
  const [activeTab, setActiveTab] = useState('MACHINES');
  const t = useTranslations();

  return (
    <div className="space-y-4">
      <Tabs
        tabs={[
          {
            id: 'MACHINES',
            label: (
              <>
                <MdPrecisionManufacturing size={16} />
                {t('machinery.tabs.machines')}
              </>
            ),
          },
          {
            id: 'CATEGORIES',
            label: (
              <>
                <MdCategory size={16} />
                {t('machinery.tabs.categories')}
              </>
            ),
          },
        ]}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {activeTab === 'MACHINES' ? <MachinesTable /> : <CategoriesTable />}
    </div>
  );
}
