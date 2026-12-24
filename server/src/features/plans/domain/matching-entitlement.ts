import { PlanId } from './plan-id.enum';

/** Shared by matching search and contact eligibility. */
export const MATCHING_PLAN_IDS: PlanId[] = [
  PlanId.PRO_MONTHLY,
  PlanId.PRO_YEARLY,
  PlanId.ENTERPRISE_MONTHLY,
  PlanId.ENTERPRISE_YEARLY,
];

export const hasMatchingEntitlement = (planId: PlanId): boolean =>
  MATCHING_PLAN_IDS.includes(planId);
