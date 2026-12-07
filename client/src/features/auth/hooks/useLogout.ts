'use client';

import { useState } from 'react';
import { useLocalizedRouter as useRouter } from '@/shared/i18n/useLocalizedRouter';
import { useTranslations } from 'next-intl';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/shared/stores/auth-store';
import { cancelPendingRefreshForLogout } from '@/shared/api/axios-instance';
import { toast } from 'sonner';

interface UseLogoutOptions {
  onSuccess?: () => void;
  redirectTo?: string;
}

export function useLogout(options?: UseLogoutOptions) {
  const t = useTranslations('nav');
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearAuth = useAuthStore((s) => s.clearAuth);

  const logout = async () => {
    setIsLoggingOut(true);
    cancelPendingRefreshForLogout();
    clearAuth();
    queryClient.clear();
    try {
      // Call Nextjs BFF route to clear httpOnly cookies and notify backend
      await fetch('/api/auth/logout', {
        method: 'POST',
      });
      options?.onSuccess?.();

      //Redirect and refresh
      const target = options?.redirectTo ?? '/';
      router.push(target);
      router.refresh();

      toast.success(t('loggedOut'), { duration: 500 });
    } catch {
      clearAuth();
      queryClient.clear();
      router.push(options?.redirectTo ?? '/');
      toast.error(t('logoutFailed'));
    } finally {
      setIsLoggingOut(false);
    }
  };

  return { logout, isLoggingOut };
}
