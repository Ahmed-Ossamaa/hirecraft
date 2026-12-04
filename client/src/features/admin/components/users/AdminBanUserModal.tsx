'use client';

import { useTranslations } from 'next-intl';
import { Modal } from '@/shared/components/ui/Modal';
import { Button } from '@/shared/components/ui/Button';
import { MdWarning, MdLock, MdLockOpen } from 'react-icons/md';
import type { AdminUserResponseDto } from '@/shared/api/generated/model';

interface AdminBanUserModalProps {
  user: AdminUserResponseDto | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (isBanned: boolean) => void;
  isPending: boolean;
}

export function AdminBanUserModal({
  user,
  isOpen,
  onClose,
  onConfirm,
  isPending,
}: AdminBanUserModalProps) {
  const t = useTranslations();
  if (!user) return null;

  const willBan = !user.isBanned;

  const handleAction = () => {
    onConfirm(willBan);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={willBan ? t('admin.ui.banTitle') : t('admin.ui.unbanTitle')}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <div
          className={`p-4 rounded-xl border flex items-start gap-3 ${
            willBan
              ? 'bg-destructive/10 border-destructive/20 text-destructive'
              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
          }`}
        >
          {willBan ? (
            <MdWarning className="text-2xl shrink-0 mt-0.5" />
          ) : (
            <MdLockOpen className="text-2xl shrink-0 mt-0.5" />
          )}
          <div className="text-sm">
            <p className="font-semibold">
              {willBan
                ? t('admin.ui.banQuestion')
                : t('admin.ui.unbanQuestion')}
            </p>
            <p className="mt-1 opacity-90 text-xs">
              {willBan
                ? t('admin.ui.banExplanation')
                : t('admin.ui.unbanExplanation')}
            </p>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-muted/50 border border-border text-xs space-y-1">
          <div>
            <span className="text-muted-foreground">{t('admin.ui.user')} </span>
            <span className="font-semibold text-foreground">
              {user.firstName} {user.lastName}
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">
              {t('admin.ui.email')}{' '}
            </span>
            <span className="font-semibold text-foreground">{user.email}</span>
          </div>
          <div>
            <span className="text-muted-foreground">
              {t('admin.ui.roleLabel')}{' '}
            </span>
            <span className="font-semibold text-foreground">
              {t('userMenu.roles.' + user.userType)}
            </span>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isPending}
          >
            {t('admin.ui.cancel')}
          </Button>
          <Button
            variant={willBan ? 'danger' : 'primary'}
            size="sm"
            onClick={handleAction}
            disabled={isPending}
            className="flex items-center gap-1.5"
          >
            {willBan ? (
              <>
                <MdLock />
                {isPending ? t('admin.ui.banning') : t('admin.ui.confirmBan')}
              </>
            ) : (
              <>
                <MdLockOpen />
                {isPending
                  ? t('admin.ui.unbanning')
                  : t('admin.ui.confirmUnban')}
              </>
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
