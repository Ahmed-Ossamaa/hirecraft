'use client';

import { useTranslations } from 'next-intl';
import React from 'react';
import { Input } from '@/shared/components/ui/Input';
import { Select } from '@/shared/components/ui/Select';
import { Button } from '@/shared/components/ui/Button';
import { MdSearch, MdClear } from 'react-icons/md';
import { GetUsersUserType } from '@/shared/api/generated/model';

interface AdminUserFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  banStatus: string;
  onBanStatusChange: (value: string) => void;
  emailVerified: string;
  onEmailVerifiedChange: (value: string) => void;
  onReset: () => void;
}

export function AdminUserFilters({
  search,
  onSearchChange,
  banStatus,
  onBanStatusChange,
  emailVerified,
  onEmailVerifiedChange,
  onReset,
}: AdminUserFiltersProps) {
  const t = useTranslations();
  const hasActiveFilters =
    Boolean(search) || banStatus !== 'ALL' || emailVerified !== 'ALL';

  return (
    <div className="p-4 rounded-xl border border-border bg-card/60 backdrop-blur-sm space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {/* Search */}
        <div className="relative">
          <Input
            placeholder={t('admin.ui.searchByNameOrEmail')}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-base pointer-events-none" />
        </div>

        {/* Ban Status */}
        <Select
          value={banStatus}
          onChange={(e) => onBanStatusChange(e.target.value)}
          options={[
            { label: t('admin.ui.allAccountStatuses'), value: 'ALL' },
            { label: t('admin.ui.activeOnly'), value: 'ACTIVE' },
            { label: t('admin.ui.bannedOnly'), value: 'BANNED' },
          ]}
        />

        {/* Email Verification */}
        <Select
          value={emailVerified}
          onChange={(e) => onEmailVerifiedChange(e.target.value)}
          options={[
            { label: t('admin.ui.allVerification'), value: 'ALL' },
            { label: t('admin.ui.verifiedOnly'), value: 'VERIFIED' },
            { label: t('admin.ui.unverifiedOnly'), value: 'UNVERIFIED' },
          ]}
        />
      </div>

      {hasActiveFilters && (
        <div className="flex justify-end pt-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
          >
            <MdClear className="text-sm" />
            {t('admin.ui.clearFilters')}
          </Button>
        </div>
      )}
    </div>
  );
}
