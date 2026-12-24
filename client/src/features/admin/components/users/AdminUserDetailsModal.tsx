"use client";

import { useTranslations, useLocale } from "next-intl";
import { useState } from "react";
import Image from "next/image";
import { Modal } from "@/shared/components/ui/Modal";
import { Button } from "@/shared/components/ui/Button";
import {
  MdContentCopy,
  MdCheck,
  MdVerified,
  MdDangerous,
  MdEmail,
  MdPhone,
  MdCalendarToday,
} from "react-icons/md";
import type { AdminUserResponseDto } from "@/shared/api/generated/model";
import Link from "@/shared/i18n/LocalizedLink";
import { messageRoute } from "@/features/messages/utils";
import { useAuthStore } from "@/shared/stores/auth-store";

interface AdminUserDetailsModalProps {
  user: AdminUserResponseDto | null;
  isOpen: boolean;
  onClose: () => void;
  onToggleBanClick: () => void;
  onViewWorkerProfile?: (workerProfileId: string) => void;
}

export function AdminUserDetailsModal({
  user,
  isOpen,
  onClose,
  onToggleBanClick,
  onViewWorkerProfile,
}: AdminUserDetailsModalProps) {
  const t = useTranslations();
  const locale = useLocale();
  const currentUserId = useAuthStore((state) => state.user?.id);
  const [copied, setCopied] = useState(false);

  if (!user) return null;

  const handleCopyId = () => {
    navigator.clipboard.writeText(user.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t("admin.ui.userProfileDetails")}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-6">
        {/* Header summary */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 rounded-xl bg-muted/40 border border-border">
          <div className="w-16 h-16 rounded-full bg-primary/10 border border-border flex items-center justify-center overflow-hidden shrink-0 relative">
            {user.avatarURL ? (
              <Image
                src={user.avatarURL}
                alt={`${user.firstName} ${user.lastName}`}
                fill
                sizes="64px"
                className="object-cover"
              />
            ) : (
              <span className="text-xl font-bold text-primary">
                {user.firstName[0]}
                {user.lastName[0]}
              </span>
            )}
          </div>

          <div className="flex-1 text-center sm:text-start space-y-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h3 className="text-lg font-bold text-foreground">
                {user.firstName} {user.lastName}
              </h3>
              <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-primary/10 text-primary border border-primary/20">
                {t(`userMenu.roles.${user.userType}`)}
              </span>
              {user.companyName && (
                <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-secondary text-secondary-foreground border border-border">
                  {t("admin.ui.companyLabel")} {user.companyName}
                  {user.companyRole
                    ? ` (${t(`userMenu.roles.${user.companyRole}`)})`
                    : ""}
                </span>
              )}
              {user.workerProfileId && (
                <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full font-medium bg-primary/10 text-primary border border-primary/20">
                  <MdVerified className="text-xs" /> {t("admin.ui.hasProfile")}
                </span>
              )}
              {user.isEmailVerified ? (
                <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <MdVerified className="text-xs" /> {t("admin.ui.verified")}
                </span>
              ) : (
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  {t("admin.ui.unverified")}
                </span>
              )}
              {user.isBanned && (
                <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-destructive/10 text-destructive border border-destructive/20 font-medium">
                  <MdDangerous className="text-xs" /> {t("admin.ui.banned")}
                </span>
              )}
            </div>

            <p
              dir="ltr"
              className={`text-xs text-muted-foreground ${locale === "ar" ? "text-end" : "text-start"}`}
            >
              {user.email}
            </p>

            <div className="pt-1 flex items-center justify-center sm:justify-start gap-2">
              <span className="text-xs font-mono text-muted-foreground bg-background px-2 py-0.5 rounded border border-border">
                {user.id}
              </span>
              <button
                type="button"
                onClick={handleCopyId}
                className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                title={t("admin.ui.copyUserId")}
              >
                {copied ? (
                  <MdCheck className="text-emerald-500" />
                ) : (
                  <MdContentCopy />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Detailed Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-xl border border-border bg-card space-y-2">
            <span className="font-semibold text-muted-foreground uppercase tracking-wider block">
              {t("admin.ui.contactInformation")}
            </span>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-foreground">
                <MdEmail className="text-muted-foreground text-sm shrink-0" />
                <span dir="ltr" className="text-start">
                  {user.email}
                </span>
              </div>
              <div className="flex items-center gap-2 text-foreground">
                <MdPhone className="text-muted-foreground text-sm shrink-0" />
                <span>
                  {user.phoneNumber || t("admin.ui.noRegisteredPhone")}
                </span>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-card space-y-2">
            <span className="font-semibold text-muted-foreground uppercase tracking-wider block">
              {t("admin.ui.personalDetails")}
            </span>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-foreground">
                <span className="text-muted-foreground">
                  {t("admin.ui.gender")}
                </span>
                <span className="font-medium">
                  {user.gender
                    ? t(`enums.gender.${user.gender}`)
                    : t("admin.ui.notSpecified")}
                </span>
              </div>
              <div className="flex items-center justify-between text-foreground">
                <span className="text-muted-foreground">
                  {t("admin.ui.dateOfBirth")}
                </span>
                <span className="font-medium">
                  {user.dob
                    ? new Date(user.dob).toLocaleDateString(locale)
                    : t("admin.ui.notSpecified")}
                </span>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-card space-y-2 sm:col-span-2">
            <span className="font-semibold text-muted-foreground uppercase tracking-wider block">
              {t("admin.ui.timestampsAudit")}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="flex items-center gap-2 text-foreground">
                <MdCalendarToday className="text-muted-foreground text-sm shrink-0" />
                <span>
                  {t("admin.ui.registeredOn")}{" "}
                  <strong>
                    {new Date(user.createdAt).toLocaleString(locale)}
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-foreground">
                <MdCalendarToday className="text-muted-foreground text-sm shrink-0" />
                <span>
                  {t("admin.ui.lastUpdated")}{" "}
                  <strong>
                    {new Date(user.updatedAt).toLocaleString(locale)}
                  </strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between pt-2 border-t border-border">
          <Button
            variant={user.isBanned ? "outline" : "danger"}
            size="sm"
            onClick={onToggleBanClick}
            className="cursor-pointer"
          >
            {user.isBanned ? t("admin.ui.unbanUser") : t("admin.ui.banUser")}
          </Button>

          <div className="flex items-center gap-2">
            {user.id !== currentUserId && (
              <Link href={messageRoute({ recipientId: user.id })}>
                <Button variant="outline" size="sm" className="cursor-pointer">
                  {t("admin.ui.messageUser")}
                </Button>
              </Link>
            )}
            {user.workerProfileId && onViewWorkerProfile && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onViewWorkerProfile(user.workerProfileId!);
                  onClose();
                }}
                className="cursor-pointer text-primary border-primary/30 hover:bg-primary/10"
              >
                {t("admin.ui.viewCandidateProfile")}
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="cursor-pointer"
            >
              {t("admin.ui.close")}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
