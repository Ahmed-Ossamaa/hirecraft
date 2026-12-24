'use client';

import { useLocale, useTranslations } from 'next-intl';
import { getPathname } from '@/shared/i18n/navigation';
import { isPublicPath, pathLocale } from '@/shared/i18n/routing';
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
  const locale = useLocale();
  const isLoggingOut = useAuthStore((s) => s.isLoggingOut);
  const queryClient = useQueryClient();
  const clearAuth = useAuthStore((s) => s.clearAuth);

  const logout = async () => {
    if (useAuthStore.getState().isLoggingOut) return;
    useAuthStore.getState().setLoggingOut(true);
    cancelPendingRefreshForLogout();
    clearAuth();
    queryClient.clear();
    try {
      // Call Nextjs BFF route to clear httpOnly cookies and notify backend
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      });
      if (!response.ok) throw new Error('Logout request failed');
      options?.onSuccess?.();

      toast.success(t('loggedOut'), { duration: 500 });
    } catch {
      toast.error(t('logoutFailed'));
    } finally {
      const target = options?.redirectTo ?? '/';
      const pathname = target.split(/[?#]/)[0];
      const destination =
        !pathLocale(pathname) && isPublicPath(pathname)
          ? getPathname({ locale, href: target })
          : target;
      window.location.replace(destination);
    }
  };

  return { logout, isLoggingOut };
}
