'use client';

import React from 'react';
import { CurrentSubscriptionDto } from '@/shared/api/generated/model';
import { UsageMeter } from './UsageMeter';
import { Button } from '@/shared/components/ui/Button';
import { useConfirm } from '@/shared/providers/confirm-provider';
import { useCancelCompanySubscription } from '../api/useBilling';
import {
  MdWorkOutline,
  MdPostAdd,
  MdGroup,
  MdWarning,
  MdCreditCard,
  MdCalendarToday,
} from 'react-icons/md';
import { formatDate } from '@/shared/utils/date-utils';
import { useTranslations, useLocale } from 'next-intl';

interface CurrentPlanCardProps {
  subscription: CurrentSubscriptionDto;
  isAdmin: boolean;
  onUpgradeClick?: () => void;
}

export const CurrentPlanCard: React.FC<CurrentPlanCardProps> = ({
  subscription,
  isAdmin,
  onUpgradeClick,
}) => {
  const t = useTranslations();
  const locale = useLocale();
  const { confirm } = useConfirm();
  const cancelMutation = useCancelCompanySubscription();

  const plan = subscription.plan;
  const usage = subscription.usage;
  const isPaid = subscription.id !== null;
  const isCanceledAtEnd = subscription.cancelAtPeriodEnd;

  const handleCancel = async () => {
    const isConfirmed = await confirm({
      title: t('billing.cancelConfirmTitle'),
      message: t('billing.cancelConfirmMessage', {
        plan: plan?.name || t('billing.free'),
        date: formatDate(subscription.currentPeriodEnd, locale),
      }),
      confirmText: t('billing.cancelConfirm'),
      cancelText: t('billing.keepSubscription'),
      variant: 'danger',
    });

    if (isConfirmed) {
      cancelMutation.mutate();
    }
  };

  const limits = plan?.limits ?? {
    maxActiveJobs: 1,
    maxJobPostings: 1,
    maxUsers: 1,
  };

  return (
    <div className="bg-card rounded-2xl border border-border/80 shadow-sm overflow-hidden p-6 sm:p-8 space-y-6">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-border/60">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-headline font-semibold text-foreground tracking-tight">
              {t('billing.planHeading', {
                plan: plan?.name || t('billing.free'),
              })}
            </h2>
            <span
              className={`px-2.5 py-0.5 text-xs font-semibold rounded-full uppercase tracking-wider ${
                subscription.status === 'ACTIVE'
                  ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                  : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
              }`}
            >
              {t(`billing.status.${subscription.status}`)}
            </span>

            {isPaid && (
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-primary/10 text-primary border border-primary/20 capitalize">
                {plan?.interval
                  ? t(`billing.interval.${plan.interval}`)
                  : t('billing.interval.month')}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-muted-foreground pt-1">
            {subscription.currentPeriodEnd && (
              <div className="flex items-center gap-1.5">
                <MdCalendarToday className="text-sm" />
                <span>
                  {t(
                    isCanceledAtEnd ? 'billing.expiresOn' : 'billing.renewsOn',
                  )}
                  :{' '}
                  <strong className="text-foreground font-mono">
                    {formatDate(subscription.currentPeriodEnd, locale)}
                  </strong>
                </span>
              </div>
            )}

            {isPaid && (
              <div className="flex items-center gap-1.5">
                <MdCreditCard className="text-sm" />
                <span>{t('billing.standardCardBilling')}</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {isAdmin ? (
            <>
              {isPaid && !isCanceledAtEnd && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancel}
                  disabled={cancelMutation.isPending}
                  className="text-muted-foreground hover:text-rose-500 hover:border-rose-500/30 text-xs"
                >
                  {cancelMutation.isPending
                    ? t('billing.canceling')
                    : t('billing.cancelPlan')}
                </Button>
              )}

              {onUpgradeClick && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={onUpgradeClick}
                  className="text-xs"
                >
                  {isPaid ? t('billing.changePlan') : t('billing.upgradePlan')}
                </Button>
              )}
            </>
          ) : (
            <span className="text-xs text-muted-foreground italic">
              {t('billing.billingManagedByAdmins')}
            </span>
          )}
        </div>
      </div>

      {/* Scheduled Downgrade Banner */}
      {subscription.scheduledPlan && !isCanceledAtEnd && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500">
          <MdWarning className="text-xl shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <span className="font-semibold block text-sm">
              {t('billing.scheduledDowngradeTitle')}
            </span>
            {t('billing.scheduledDowngradeMessage', {
              plan: subscription.scheduledPlan.name,
              date: formatDate(subscription.currentPeriodEnd, locale),
              currentPlan: plan?.name || t('billing.free'),
            })}
          </div>
        </div>
      )}

      {/* Cancellation Banner */}
      {isCanceledAtEnd && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500">
          <MdWarning className="text-xl shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <span className="font-semibold block text-sm">
              {t('billing.scheduledCancellationTitle')}
            </span>
            {t('billing.scheduledCancellationMessage', {
              date: formatDate(subscription.currentPeriodEnd, locale),
            })}
          </div>
        </div>
      )}

      {/* Resource Consumption Meters */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider font-mono">
            {t('billing.capacityUtilization')}
          </h3>
          <span className="text-xs text-muted-foreground">
            {t('billing.currentBillingCycle')}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <UsageMeter
            label={t('billing.activePublishedJobs')}
            used={usage?.activeJobs ?? 0}
            max={limits.maxActiveJobs}
            unit={t('billing.jobsUnit')}
            description={t('billing.activeJobsDescription')}
            icon={<MdWorkOutline />}
          />

          <UsageMeter
            label={t('billing.postingCreditsConsumed')}
            used={usage?.jobPostingsUsed ?? 0}
            max={limits.maxJobPostings}
            unit={t('billing.postsUnit')}
            description={t('billing.postingCreditsDescription', {
              date: formatDate(subscription.currentPeriodEnd, locale),
            })}
            icon={<MdPostAdd />}
          />

          <UsageMeter
            label={t('billing.teamMemberSeats')}
            used={usage?.teamMembersCount ?? 0}
            max={limits.maxUsers}
            unit={t('billing.seatsUnit')}
            description={t('billing.teamSeatsDescription')}
            icon={<MdGroup />}
          />
        </div>
      </div>
    </div>
  );
};
