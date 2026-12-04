'use client';

import { MdGroup } from 'react-icons/md';
import { AdminUsersTable } from '@/features/admin/components/users/AdminUsersTable';
import { useTranslations } from 'next-intl';

export default function AdminUsersPage() {
  const t = useTranslations();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <MdGroup className="text-primary text-3xl" />
          {t('dashboard.userManagement')}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t('dashboard.userManagementDescription')}
        </p>
      </div>

      <AdminUsersTable />
    </div>
  );
}
