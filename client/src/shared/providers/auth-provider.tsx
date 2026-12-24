'use client';

import { useEffect } from 'react';
import { useAuthStore } from '../stores/auth-store';
import { customAxiosInstance } from '../api/axios-instance';
import { User } from '../api/generated/model';
import { AUTH_COOKIES } from '../constants/auth';
import { getAuthTokenClaims } from '../utils/auth-token';
import { toast } from 'sonner';
import { getApiError } from '../utils/error';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoggingOut, setAuth, clearAuth, setHydrated } =
    useAuthStore();

  useEffect(() => {
    if (isLoggingOut) return;
    let active = true;
    const controller = new AbortController();
    const hasSessionMarker = () =>
      !useAuthStore.getState().isLoggingOut &&
      document.cookie.includes(`${AUTH_COOKIES.HAS_SESSION}=true`);

    const initializeAuth = async () => {
      if (!hasSessionMarker()) {
        setHydrated(true);
        return;
      }

      if (!isAuthenticated) {
        try {
          const sessionRes = await fetch('/api/auth/session', {
            cache: 'no-store',
            credentials: 'same-origin',
            signal: controller.signal,
          });
          if (!active || !hasSessionMarker()) return;
          let accessToken = sessionRes.ok
            ? ((await sessionRes.json()) as { accessToken: string }).accessToken
            : undefined;

          if (!accessToken && sessionRes.status === 401) {
            const refreshRes = await fetch('/api/auth/refresh', {
              method: 'POST',
              credentials: 'same-origin',
              cache: 'no-store',
              signal: controller.signal,
            });
            if (!active || !hasSessionMarker()) return;
            if (refreshRes.status === 429) {
              toast.error(
                getApiError({
                  response: { data: { code: 'RATE_LIMIT_EXCEEDED' } },
                }),
              );
              return;
            }
            if (refreshRes.ok) {
              accessToken = (await refreshRes.json()).accessToken;
            }
          }

          if (accessToken) {
            const userResponse = await customAxiosInstance<{ data: User }>({
              url: '/api/v1/users/me',
              method: 'GET',
              headers: { Authorization: `Bearer ${accessToken}` },
              signal: controller.signal,
            });
            if (!active || !hasSessionMarker()) return;

            const user = userResponse.data;
            if (user) {
              const currentAccessToken =
                useAuthStore.getState().accessToken ?? accessToken;
              const { companyId, role } =
                getAuthTokenClaims(currentAccessToken);
              setAuth(user, companyId, role, currentAccessToken);
              return;
            }
          }
          if (active && hasSessionMarker()) clearAuth();
        } catch {
          if (active && hasSessionMarker()) clearAuth();
        } finally {
          if (active) setHydrated(true);
        }
      } else {
        setHydrated(true);
      }
    };

    initializeAuth();
    return () => {
      active = false;
      controller.abort();
    };
  }, [isAuthenticated, isLoggingOut, setAuth, clearAuth, setHydrated]);

  return <>{children}</>;
}
