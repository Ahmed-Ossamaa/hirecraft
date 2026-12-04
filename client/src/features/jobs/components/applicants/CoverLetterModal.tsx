'use client';

import React from 'react';
import { Modal } from '@/shared/components/ui/Modal';
import { Button } from '@/shared/components/ui/Button';
import { EmployerApplicationResponseDto } from '@/shared/api/generated/model';
import { formatDate } from '@/shared/utils/date-utils';
import { FiFileText } from 'react-icons/fi';
import { MdPersonOutline } from 'react-icons/md';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';

interface CoverLetterModalProps {
  isOpen: boolean;
  onClose: () => void;
  application: EmployerApplicationResponseDto | null;
  onViewProfile?: (workerProfileId: string) => void;
}

export const CoverLetterModal: React.FC<CoverLetterModalProps> = ({
  isOpen,
  onClose,
  application,
  onViewProfile,
}) => {
  const t = useTranslations();
  const locale = useLocale();
  if (!application) return null;

  const initials = application.applicantName
    ? application.applicantName
        .split(' ')
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join('')
    : 'U';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('jobs.applicants.coverLetterTitle')}
      maxWidth="max-w-xl"
      footer={
        <div className="flex items-center justify-between w-full gap-3">
          <Button variant="ghost" size="sm" onClick={onClose}>
            {t('jobs.applicants.close')}
          </Button>
          {onViewProfile && application.workerProfileId && (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<MdPersonOutline className="text-base" />}
              onClick={() => {
                onClose();
                onViewProfile(application.workerProfileId);
              }}
            >
              {t('jobs.applicants.viewFullProfile')}
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        {/* Applicant Header summary */}
        <div className="flex items-center gap-3 p-3 rounded-xl bg-card-hover border border-border/60">
          <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-semibold text-xs shrink-0 overflow-hidden">
            {application.applicantAvatar ? (
              <Image
                src={application.applicantAvatar}
                alt={
                  application.applicantName || t('jobs.applicants.candidate')
                }
                className="object-cover"
                width={40}
                height={40}
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h4 className="font-medium text-foreground text-sm truncate">
              {application.applicantName ||
                t('jobs.applicants.unknownCandidate')}
            </h4>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span dir="auto" className="truncate">
                {application.workerTitle || t('jobs.applicants.candidate')}
              </span>
              {application.createdAt && (
                <>
                  <span>•</span>
                  <span>
                    {t('jobs.applicants.applied')}{' '}
                    {formatDate(application.createdAt, locale)}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Cover Letter Content */}
        <div className="p-4 rounded-xl bg-card border border-border">
          <div className="flex items-center gap-2 mb-3 text-xs font-mono uppercase tracking-wider text-primary font-semibold">
            <FiFileText className="text-sm" />
            {t('jobs.applicants.candidateMessage')}
          </div>
          <div
            dir="auto"
            className="text-sm text-foreground leading-relaxed whitespace-pre-wrap max-h-[50vh] overflow-y-auto custom-scrollbar"
          >
            {application.coverLetter || t('jobs.applicants.noCoverLetter')}
          </div>
        </div>
      </div>
    </Modal>
  );
};
