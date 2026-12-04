'use client';

import { useTranslations } from 'next-intl';
import React, { useState, useRef, useEffect } from 'react';
import Link from '@/shared/i18n/LocalizedLink';
import { Button } from '@/shared/components/ui/Button';
import { Job, JobStatus } from '@/shared/api/generated/model';
import {
  MdMoreVert,
  MdCheckCircleOutline,
  MdOutlineDrafts,
  MdCancel,
  MdDeleteForever,
  MdOpenInNew,
} from 'react-icons/md';

interface AdminJobActionMenuProps {
  job: Job;
  onStatusChange: (job: Job, newStatus: JobStatus) => void | Promise<void>;
  onDeleteJob: (job: Job) => void | Promise<void>;
  disabled?: boolean;
}

export function AdminJobActionMenu({
  job,
  onStatusChange,
  onDeleteJob,
  disabled = false,
}: AdminJobActionMenuProps) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleScroll() {
      setOpen(false);
    }

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, []);

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!open && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const opensUp = spaceBelow < 280 && rect.top > 280;
      const menuWidth = 200;
      const isRtl = document.documentElement.dir === 'rtl';
      const preferredLeft = isRtl ? rect.left : rect.right - menuWidth;
      const maxLeft = Math.max(8, window.innerWidth - menuWidth - 8);
      const left = Math.min(Math.max(preferredLeft, 8), maxLeft);

      setDropdownStyle({
        position: 'fixed',
        top: opensUp ? undefined : rect.bottom + 6,
        bottom: opensUp ? window.innerHeight - rect.top + 6 : undefined,
        left,
        width: menuWidth,
        zIndex: 9999,
      });
    }
    setOpen(!open);
  };

  const handleSelectStatus = async (newStatus: JobStatus) => {
    setOpen(false);
    await onStatusChange(job, newStatus);
  };

  const handleDelete = async () => {
    setOpen(false);
    await onDeleteJob(job);
  };

  return (
    <div className="relative inline-block text-start" ref={ref}>
      <Button
        variant="ghost"
        size="sm"
        aria-label={t('admin.ui.jobActions')}
        title={t('admin.ui.jobActionsLabel')}
        disabled={disabled}
        className="h-8 w-8 p-0 text-muted-foreground hover:bg-muted/50 hover:text-foreground"
        onClick={handleToggle}
      >
        <MdMoreVert className="text-lg" />
      </Button>

      {open && (
        <div
          style={dropdownStyle}
          className="rounded-xl bg-card shadow-xl ring-1 ring-border/80 border border-border py-1.5 overflow-hidden text-start animate-in fade-in-0 zoom-in-95 duration-100"
        >
          <div className="px-3.5 py-1 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
            {t('admin.ui.changeStatus')}
          </div>

          {job.status !== JobStatus.PUBLISHED && (
            <button
              type="button"
              onClick={() => handleSelectStatus(JobStatus.PUBLISHED)}
              className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer"
            >
              <MdCheckCircleOutline className="text-sm" />
              {t('admin.ui.publishJob')}
            </button>
          )}

          {job.status !== JobStatus.DRAFT && (
            <button
              type="button"
              onClick={() => handleSelectStatus(JobStatus.DRAFT)}
              className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 transition-colors cursor-pointer"
            >
              <MdOutlineDrafts className="text-sm" />
              {t('admin.ui.moveToDraft')}
            </button>
          )}

          {job.status !== JobStatus.CLOSED && (
            <button
              type="button"
              onClick={() => handleSelectStatus(JobStatus.CLOSED)}
              className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-destructive/10 transition-colors cursor-pointer"
            >
              <MdCancel className="text-sm" />
              {t('admin.ui.closeJob')}
            </button>
          )}

          <div className="border-t border-border/50 my-1" />

          <Link
            href={`/jobs?jobId=${job.id}`}
            target="_blank"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-foreground hover:bg-card-hover transition-colors cursor-pointer"
          >
            <MdOpenInNew className="text-sm text-muted-foreground" />
            {t('admin.ui.viewPublicListing')}
          </Link>

          <div className="border-t border-border/50 my-1" />

          <button
            type="button"
            onClick={handleDelete}
            className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
          >
            <MdDeleteForever className="text-sm" />
            {t('admin.ui.deletePermanently')}
          </button>
        </div>
      )}
    </div>
  );
}
