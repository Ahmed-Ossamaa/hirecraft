'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { MdPerson, MdUpload, MdDelete } from 'react-icons/md';
import {
  useUploadAvatar,
  useRemoveAvatar,
  useGetProfile,
} from '@/shared/api/generated/users/users';
import { useAuthStore } from '@/shared/stores/auth-store';
import { toast } from 'sonner';
import { Button } from '@/shared/components/ui/Button';
import { getApiError } from '@/shared/utils/error';
import { useTranslations, useLocale } from 'next-intl';

export const AvatarUpload: React.FC = () => {
  const t = useTranslations();
  const locale = useLocale();
  const dir = locale === 'ar' ? ('rtl' as const) : ('ltr' as const);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadAvatarMutation = useUploadAvatar();
  const removeAvatarMutation = useRemoveAvatar();

  const user = useAuthStore((s) => s.user);
  const setAuth = useAuthStore((s) => s.setAuth);
  const organizationId = useAuthStore((s) => s.organizationId);
  const companyRole = useAuthStore((s) => s.companyRole);
  const { refetch } = useGetProfile({ query: { enabled: false } });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error(t('dashboard.avatar.invalidFile'));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error(t('dashboard.avatar.tooLarge'));
      return;
    }

    try {
      await uploadAvatarMutation.mutateAsync({
        data: { image: file as any },
      });
      toast.success(t('dashboard.avatar.uploaded'));

      // Refetch profile to get the new avatar URL
      const res = await refetch();
      if (res.data?.data) {
        setAuth(res.data.data as any, organizationId, companyRole);
      }
    } catch (error) {
      toast.error(getApiError(error, t('dashboard.avatar.uploadFailed')));
    }
  };

  const handleRemove = async () => {
    try {
      await removeAvatarMutation.mutateAsync();
      toast.success(t('dashboard.avatar.removed'));

      const res = await refetch();
      if (res.data?.data) {
        setAuth(res.data.data as any, organizationId, companyRole);
      }
    } catch (error) {
      toast.error(getApiError(error, t('dashboard.avatar.removeFailed')));
    }
  };

  return (
    <div
      dir={dir}
      className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 mb-8 pb-8 border-b border-border/50"
    >
      <div className="relative group">
        <div className="w-24 h-24 rounded-full bg-input border-2 border-border overflow-hidden flex items-center justify-center text-muted-foreground shrink-0 relative">
          {user?.avatarURL ? (
            <Image
              src={user.avatarURL}
              alt={t('dashboard.avatar.title')}
              className="w-full h-full object-cover"
              priority
              width={128}
              height={128}
            />
          ) : (
            <MdPerson className="text-4xl" />
          )}

          {/* Hover overlay for upload */}
          <div
            className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <MdUpload className="text-white text-2xl" />
          </div>
        </div>

        {user?.avatarURL && (
          <button
            type="button"
            onClick={handleRemove}
            disabled={removeAvatarMutation.isPending}
            className="absolute -top-1 -end-1 w-7 h-7 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-md transition-colors"
            title={t('dashboard.avatar.remove')}
            aria-label={t('dashboard.avatar.remove')}
          >
            <MdDelete className="text-sm" />
          </button>
        )}
      </div>

      <div>
        <h3 className="font-semibold text-foreground text-sm">
          {t('dashboard.avatar.title')}
        </h3>
        <p className="text-xs text-muted-foreground mt-1 mb-3">
          {t('dashboard.avatar.requirements')}
        </p>
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*"
          onChange={handleFileChange}
        />
        <div className="flex gap-3">
          <Button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadAvatarMutation.isPending}
            variant="outline"
          >
            {uploadAvatarMutation.isPending
              ? t('dashboard.avatar.uploading')
              : t('dashboard.avatar.upload')}
          </Button>
        </div>
      </div>
    </div>
  );
};
