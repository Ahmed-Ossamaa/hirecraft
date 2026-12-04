import type { Plan } from '@/shared/api/generated/model';

type BillingTranslate = (
  key: string,
  params?: Record<string, string | number>,
) => string;

export interface PlanPriceDisplay {
  formattedPrice: string;
  period?: string;
  subtext?: string;
}

/**
 * Calculates annual savings percentage compared to paying monthly for 12 months.
 */
export const calculateAnnualSavingsPercent = (
  monthlyPrice?: number,
  yearlyPrice?: number,
): number => {
  if (!monthlyPrice || monthlyPrice <= 0 || !yearlyPrice || yearlyPrice <= 0) {
    return 0;
  }
  const annualizedMonthly = monthlyPrice * 12;
  if (annualizedMonthly <= yearlyPrice) return 0;
  return Math.round(
    ((annualizedMonthly - yearlyPrice) / annualizedMonthly) * 100,
  );
};

/**
 * Calculates maximum annual discount percentage across all yearly plans in the list.
 */
export const calculateMaxAnnualDiscount = (plans: Plan[]): number => {
  const yearlyPlans = plans.filter((p) => p.interval === 'year' && p.price > 0);
  const discounts = yearlyPlans.map((yrPlan) => {
    const moPlan = plans.find(
      (p) =>
        p.name.toLowerCase() === yrPlan.name.toLowerCase() &&
        p.interval === 'month',
    );
    return calculateAnnualSavingsPercent(moPlan?.price, yrPlan.price);
  });
  return discounts.length > 0 ? Math.max(0, ...discounts) : 0;
};

/**
 * Formats price display, billing period label, and savings subtext.
 */
export const formatPlanPriceDisplay = (
  plan: Plan,
  billingInterval: 'month' | 'year',
  discountPercent = 0,
  t: BillingTranslate,
  locale: string,
): PlanPriceDisplay => {
  if (plan.price === 0) {
    return {
      formattedPrice: t('billing.freePrice'),
      period: t('billing.forever'),
      subtext: undefined,
    };
  }

  const formattedPrice = `${plan.price.toLocaleString(locale)} ${plan.currency}`;
  const period = t(
    billingInterval === 'year'
      ? 'billing.perYearShort'
      : 'billing.perMonthShort',
  );

  let subtext: string | undefined;
  if (billingInterval === 'year') {
    const monthlyEquivalent = Math.round(plan.price / 12).toLocaleString(
      locale,
    );
    subtext = t(
      discountPercent > 0
        ? 'billing.monthlyEquivalentSavings'
        : 'billing.monthlyEquivalent',
      {
        price: monthlyEquivalent,
        currency: plan.currency,
        percent: discountPercent,
      },
    );
  }

  return { formattedPrice, period, subtext };
};
