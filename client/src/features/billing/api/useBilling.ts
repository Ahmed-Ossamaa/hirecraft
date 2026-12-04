'use client';

import { useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useGetSubscription,
  useCancelSubscription as useOrvalCancelSubscription,
  useCreateCheckoutSession as useOrvalCreateCheckoutSession,
  useConfirmCheckout as useOrvalConfirmCheckout,
  useChangePlan as useOrvalChangePlan,
  getGetSubscriptionQueryKey,
} from '@/shared/api/generated/billing/billing';
import { useGetPlans } from '@/shared/api/generated/plans/plans';
import { useAuthStore } from '@/shared/stores/auth-store';
import { toast } from 'sonner';
import type {
  Plan,
  PlanId,
  CreateCheckoutSessionDtoPlanId,
} from '@/shared/api/generated/model';
import { getApiError } from '@/shared/utils/error';
import { useTranslations } from 'next-intl';

export const useCompanySubscription = () => {
  const companyId = useAuthStore((s) => s.organizationId);

  const query = useGetSubscription({
    query: {
      enabled: !!companyId,
    },
  });

  return {
    ...query,
    subscription: query.data?.data,
    plan: query.data?.data?.plan,
    usage: query.data?.data?.usage,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
};

export const useAvailablePlans = () => {
  const query = useGetPlans();

  const plans: Plan[] = query.data?.data ?? [];

  const monthlyPlans = plans.filter((p) => p.interval === 'month');
  const yearlyPlans = plans.filter((p) => p.interval === 'year');

  return {
    ...query,
    plans,
    monthlyPlans,
    yearlyPlans,
  };
};

export const useCreateCheckout = () => {
  const t = useTranslations();
  const companyId = useAuthStore((s) => s.organizationId);
  const activeAttemptKeyRef = useRef<string | null>(null);

  const mutation = useOrvalCreateCheckoutSession<unknown>({
    mutation: {
      onSuccess: (response) => {
        activeAttemptKeyRef.current = null;
        const checkoutUrl = response?.data?.url;
        if (checkoutUrl) {
          toast.info(t('billing.redirectingCheckout'));
          window.location.href = checkoutUrl;
        } else {
          toast.error(t('billing.checkoutUrlFailure'));
        }
      },
      onError: (error) => {
        // We preserve activeAttemptKeyRef.current so retrying the exact same
        // failed or timed-out action reuses the same idempotency key
        toast.error(getApiError(error, t('billing.checkoutFailure')));
      },
    },
  });

  const initiateCheckout = async (
    planId: CreateCheckoutSessionDtoPlanId,
    customIdempotencyKey?: string,
  ) => {
    if (!companyId) {
      toast.error(t('billing.companyInfoMissing'));
      return;
    }

    if (mutation.isPending) {
      return;
    }

    // Reuse existing key for this checkout session attempt or generate one
    if (!activeAttemptKeyRef.current) {
      activeAttemptKeyRef.current = customIdempotencyKey || crypto.randomUUID();
    }

    const idempotencyKey = customIdempotencyKey || activeAttemptKeyRef.current;

    return mutation.mutateAsync({
      companyId,
      data: {
        planId,
        idempotencyKey,
      },
    });
  };

  const resetCheckoutAttempt = () => {
    activeAttemptKeyRef.current = null;
  };

  return {
    ...mutation,
    initiateCheckout,
    resetCheckoutAttempt,
    isPending: mutation.isPending,
  };
};

export const useCancelCompanySubscription = () => {
  const t = useTranslations();
  const queryClient = useQueryClient();

  return useOrvalCancelSubscription<unknown>({
    mutation: {
      onSuccess: () => {
        toast.success(t('billing.cancelSuccess'));
        queryClient.invalidateQueries({
          queryKey: getGetSubscriptionQueryKey(),
        });
      },
      onError: (error) => {
        toast.error(getApiError(error, t('billing.cancelFailure')));
      },
    },
  });
};

export const useConfirmCheckoutSession = () => {
  const t = useTranslations();
  const queryClient = useQueryClient();

  return useOrvalConfirmCheckout<unknown>({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getGetSubscriptionQueryKey(),
        });
      },
      onError: (error) => {
        toast.error(getApiError(error, t('billing.confirmCheckoutFailure')));
      },
    },
  });
};

export const useChangeSubscriptionPlan = () => {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const activeAttemptKeyRef = useRef<string | null>(null);

  const mutation = useOrvalChangePlan<unknown>({
    mutation: {
      onSuccess: (response) => {
        activeAttemptKeyRef.current = null;
        queryClient.invalidateQueries({
          queryKey: getGetSubscriptionQueryKey(),
        });

        const action = response?.data?.action;
        const checkoutUrl = response?.data?.url;

        if (action === 'CHECKOUT' && checkoutUrl) {
          toast.info(t('billing.redirectingCheckout'));
          window.location.href = checkoutUrl;
        } else if (action === 'UPGRADED') {
          toast.success(t('billing.upgradeSuccess'));
        } else if (action === 'DOWNGRADE_SCHEDULED') {
          toast.success(t('billing.downgradeSuccess'));
        }
      },
      onError: (error) => {
        toast.error(getApiError(error, t('billing.changePlanFailure')));
      },
    },
  });

  const changePlan = (planId: PlanId, customIdempotencyKey?: string) => {
    if (mutation.isPending) {
      return;
    }

    if (!activeAttemptKeyRef.current) {
      activeAttemptKeyRef.current = customIdempotencyKey || crypto.randomUUID();
    }

    const idempotencyKey = customIdempotencyKey || activeAttemptKeyRef.current;

    mutation.mutate({
      data: {
        planId,
        idempotencyKey,
      },
    });
  };

  return {
    ...mutation,
    changePlan,
    isPending: mutation.isPending,
  };
};
