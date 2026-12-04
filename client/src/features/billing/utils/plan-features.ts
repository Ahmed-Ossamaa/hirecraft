import type { Plan } from '@/shared/api/generated/model';

type BillingTranslate = (
  key: string,
  params?: Record<string, string | number>,
) => string;

/**
 * Returns tier rank number for plan hierarchy comparison.
 * 0: Free, 1: Starter, 2: Pro/Professional, 3: Enterprise
 */
export const getTierLevel = (plan?: Plan | null): number => {
  if (!plan) return 0;
  const name = plan.name.toLowerCase();
  if (name === 'starter') return 1;
  if (name === 'pro' || name === 'professional') return 2;
  if (name === 'enterprise') return 3;
  return 0; // free
};

/**
 * Returns descriptive marketing summary for a plan tier.
 */
export const getPlanDescription = (plan: Plan, t: BillingTranslate): string => {
  if (plan.price === 0) {
    return t('billing.description.free');
  }
  const nameLower = plan.name.toLowerCase();
  if (nameLower === 'starter') {
    return t('billing.description.starter');
  }
  if (nameLower === 'pro' || nameLower === 'professional') {
    return t('billing.description.pro');
  }
  return t('billing.description.enterprise');
};

/**
 * Generates the feature bullet list based on plan limits and billing interval.
 */
export const getPlanFeatures = (
  plan: Plan,
  billingInterval: 'month' | 'year',
  t: BillingTranslate,
): string[] => {
  const { limits } = plan;
  const isFree = plan.price === 0;
  const nameLower = plan.name.toLowerCase();
  const isStarter = nameLower === 'starter';
  const isPro = nameLower === 'pro' || nameLower === 'professional';
  const intervalLabel = t(
    billingInterval === 'year'
      ? 'billing.features.perYear'
      : 'billing.features.perMonth',
  );
  const activeJobs = t('billing.features.activeJobs', {
    count: limits.maxActiveJobs,
  });
  const postingCredits = t('billing.features.postingCredits', {
    count: limits.maxJobPostings,
    interval: intervalLabel,
  });
  const teamSeats = t('billing.features.teamSeats', { count: limits.maxUsers });

  if (isFree) {
    return [
      activeJobs,
      t('billing.features.postingMonthly', { count: limits.maxJobPostings }),
      teamSeats,
    ];
  }

  if (isStarter) {
    return [
      activeJobs,
      postingCredits,
      teamSeats,
      t('billing.features.advancedSearch'),
    ];
  }

  if (isPro) {
    return [
      activeJobs,
      postingCredits,
      teamSeats,
      t('billing.features.advancedSearch'),
      t('billing.features.machineAnalytics'),
    ];
  }

  return [
    t('billing.features.unlimitedJobs'),
    t('billing.features.unlimitedPostings'),
    t('billing.features.unlimitedSeats'),
    t('billing.features.advancedSearch'),
    t('billing.features.machineAnalytics'),
    t('billing.features.accountManager'),
  ];
};
