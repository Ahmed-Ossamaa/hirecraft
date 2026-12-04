'use client';

import { Suspense } from 'react';
import { MdWorkOutline } from 'react-icons/md';
import { TableSkeleton } from '@/shared/components/ui/TableSkeleton';
import { AdminJobsTable } from '@/features/admin/components/jobs/AdminJobsTable';
import { useTranslations } from 'next-intl';

export default function AdminJobsPage() {
  const t = useTranslations();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <MdWorkOutline className="text-primary text-3xl" />
          {t('dashboard.jobModeration')}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t('dashboard.jobModerationDescription')}
        </p>
      </div>

      <Suspense fallback={<TableSkeleton rows={8} />}>
        <AdminJobsTable />
      </Suspense>
    </div>
  );
}
