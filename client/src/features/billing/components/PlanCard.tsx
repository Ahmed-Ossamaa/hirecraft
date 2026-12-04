'use client';

import React from 'react';
import { Button } from '@/shared/components/ui/Button';
import { useConfirm } from '@/shared/providers/confirm-provider';
import type { Plan, PlanId } from '@/shared/api/generated/model';
import { getTierLevel } from '../utils/plan-features';
import { formatPlanPriceDisplay } from '../utils/plan-pricing';
import { PlanCardView } from './PlanCardView';
import { useTranslations, useLocale } from 'next-intl';
import { formatDate } from '@/shared/utils/date-utils';

export interface PlanCardProps {
  plan: Plan;
  monthlyPrice?: number;
  currentPlan?: Plan | null;
  currentPeriodEnd?: string | null;
  isCurrentPlan: boolean;
  isScheduledPlan?: boolean;
  billingInterval: 'month' | 'year';
  isAdmin: boolean;
  onSelectPlan: (planId: PlanId) => void;
  isLoading: boolean;
}

/**
 * Dashboard subscription action wrapper for PlanCardView.
 * Handles confirmation dialogs, permissions, and upgrade/downgrade mutations.
 */
export const PlanCard: React.FC<PlanCardProps> = ({
  plan,
  monthlyPrice,
  currentPlan,
  currentPeriodEnd,
  isCurrentPlan,
  isScheduledPlan,
  billingInterval,
  isAdmin,
  onSelectPlan,
  isLoading,
}) => {
  const t = useTranslations();
  const locale = useLocale();
  const { confirm } = useConfirm();

  const isFree = plan.price === 0;
  const currentTier = getTierLevel(currentPlan);
  const targetTier = getTierLevel(plan);

  const isUpgrade =
    targetTier > currentTier ||
    (targetTier === currentTier &&
      plan.interval === 'year' &&
      currentPlan?.interval === 'month');

  const { formattedPrice } = formatPlanPriceDisplay(
    plan,
    billingInterval,
    0,
    t,
    locale,
  );

  const handleAction = async () => {
    if (isCurrentPlan || isScheduledPlan || !isAdmin || isFree) return;

    if (isUpgrade) {
      const isConfirmed = await confirm({
        title: t('billing.upgradeConfirmTitle', {
          plan: plan.name,
          interval: t(`billing.interval.${billingInterval}`),
        }),
        message: t('billing.upgradeConfirmMessage', {
          plan: plan.name,
          price: formattedPrice,
          postings: plan.limits.maxJobPostings,
        }),
        confirmText: t('billing.upgradeConfirm', { price: formattedPrice }),
        cancelText: t('common.cancel'),
        variant: 'primary',
      });

      if (isConfirmed) {
        onSelectPlan(plan.id);
      }
    } else {
      const formattedEndDate = currentPeriodEnd
        ? formatDate(currentPeriodEnd, locale)
        : t('billing.endOfBillingCycle');

      const isConfirmed = await confirm({
        title: t('billing.scheduleDowngradeTitle', { plan: plan.name }),
        message: t('billing.scheduleDowngradeMessage', {
          plan: plan.name,
          currentPlan: currentPlan?.name || t('billing.free'),
          date: formattedEndDate,
        }),
        confirmText: t('billing.scheduleDowngrade'),
        cancelText: t('billing.keepCurrentPlan'),
        variant: 'primary',
      });

      if (isConfirmed) {
        onSelectPlan(plan.id);
      }
    }
  };

  const renderAction = () => {
    if (isCurrentPlan) {
      return (
        <Button
          variant="outline"
          className="w-full text-xs font-semibold cursor-default opacity-80 border-emerald-500/40 text-emerald-500"
          disabled
        >
          {t('billing.activePlan')}
        </Button>
      );
    }

    if (isScheduledPlan) {
      return (
        <Button
          variant="outline"
          className="w-full text-xs font-semibold cursor-default opacity-80 border-amber-500/40 text-amber-500"
          disabled
        >
          {t('billing.downgradeScheduled')}
        </Button>
      );
    }

    return (
      <Button
        variant={isUpgrade ? 'primary' : 'outline'}
        className="w-full text-xs cursor-pointer"
        onClick={handleAction}
        disabled={!isAdmin || isFree || isLoading}
      >
        {isLoading
          ? isUpgrade
            ? t('billing.upgrading')
            : t('billing.scheduling')
          : !isAdmin
            ? t('billing.adminOnly')
            : isFree
              ? t('billing.defaultFreePlan')
              : isUpgrade
                ? t('billing.upgradeTo', { plan: plan.name })
                : t('billing.downgradeTo', { plan: plan.name })}
      </Button>
    );
  };

  return (
    <PlanCardView
      plan={plan}
      billingInterval={billingInterval}
      monthlyPrice={monthlyPrice}
      isCurrentPlan={isCurrentPlan}
      isScheduledPlan={isScheduledPlan}
      action={renderAction()}
    />
  );
};
