import axios, {
  AxiosError,
  AxiosRequestConfig,
  AxiosResponse,
  CanceledError,
  InternalAxiosRequestConfig,
} from 'axios';
import { useAuthStore } from '../stores/auth-store';
import { browserLocale } from '../i18n/preference';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let refreshCooldownUntil = 0;
let refreshCooldownError: AxiosError | undefined;
let refreshSessionKey = getRefreshSessionKey();
let refreshEpoch = 0;
let activeRefreshController: AbortController | undefined;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

function getRefreshSessionKey(): string | null {
  const { isAuthenticated, user } = useAuthStore.getState();
  return isAuthenticated ? (user?.id ?? 'authenticated') : null;
}

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

function invalidatePendingRefresh(): void {
  refreshEpoch += 1;
  const controller = activeRefreshController;
  activeRefreshController = undefined;
  isRefreshing = false;
  controller?.abort();
  processQueue(new CanceledError('Authentication session changed'));
}

export function cancelPendingRefreshForLogout(): void {
  invalidatePendingRefresh();
}

useAuthStore.subscribe(() => {
  const nextSessionKey = getRefreshSessionKey();
  if (nextSessionKey !== refreshSessionKey) {
    refreshSessionKey = nextSessionKey;
    refreshCooldownUntil = 0;
    refreshCooldownError = undefined;
    invalidatePendingRefresh();
  }
});

// Request Interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const authRequest = config as InternalAxiosRequestConfig & {
      __authEpoch?: number;
    };
    if (
      authRequest.__authEpoch !== undefined &&
      authRequest.__authEpoch !== refreshEpoch
    ) {
      return Promise.reject(new CanceledError('Authentication session changed'));
    }
    const { organizationId, accessToken } = useAuthStore.getState();
    const locale = browserLocale();

    if (config.headers) {
      if (accessToken && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
      if (organizationId) {
        config.headers['x-organization-id'] = organizationId;
      }
      if (locale) {
        config.headers['Accept-Language'] = locale;
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor: 401 Refresh Token Queue & Retry
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    const isAuthEndpoint =
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/signup') ||
      originalRequest?.url?.includes('/auth/refresh') ||
      originalRequest?.url?.includes('/auth/reset-password') ||
      originalRequest?.url?.includes('/auth/verify-email') ||
      originalRequest?.url?.includes('/auth/resend-verification');

    // Don't intercept if no response or if it's an auth endpoint
    if (!error.response || isAuthEndpoint) {
      return Promise.reject(error);
    }

    if (error.response.status === 401 && !originalRequest._retry) {
      if (useAuthStore.getState().isLoggingOut) {
        return Promise.reject(new CanceledError('Logout in progress'));
      }
      originalRequest._retry = true;
      (originalRequest as typeof originalRequest & { __authEpoch?: number })
        .__authEpoch = refreshEpoch;

      if (Date.now() < refreshCooldownUntil) {
        return Promise.reject(refreshCooldownError ?? error);
      }

      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      isRefreshing = true;
      const requestEpoch = refreshEpoch;
      const refreshController = new AbortController();
      activeRefreshController = refreshController;

      try {
        const refreshResponse = await axios.post(
          `/api/auth/refresh`,
          {},
          { withCredentials: true, signal: refreshController.signal },
        );

        if (requestEpoch !== refreshEpoch) {
          throw new CanceledError('Authentication session changed');
        }

        const newAccessToken: string = refreshResponse.data?.accessToken;

        if (!newAccessToken) {
          throw new Error('Failed to get token from BFF');
        }

        useAuthStore.getState().setAccessToken(newAccessToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }
        processQueue(null, newAccessToken);
        return apiClient(originalRequest);
      } catch (refreshError) {
        if (requestEpoch !== refreshEpoch) {
          return Promise.reject(refreshError);
        }
        processQueue(refreshError, null);
        if (
          refreshError instanceof AxiosError &&
          refreshError.response?.status === 429
        ) {
          const retryAfter = refreshError.response.headers['retry-after'];
          const retryAfterSeconds = Number(retryAfter);
          const retryAt = Number.isFinite(retryAfterSeconds)
            ? Date.now() + Math.max(0, retryAfterSeconds) * 1000
            : Date.parse(String(retryAfter));
          if (Number.isFinite(retryAt) && retryAt > Date.now()) {
            refreshCooldownUntil = retryAt;
            refreshCooldownError = refreshError;
          }
          return Promise.reject(refreshError);
        }
        useAuthStore.getState().clearAuth();

        if (typeof window !== 'undefined') {
          window.location.href = '/auth';
        }

        return Promise.reject(refreshError);
      } finally {
        if (activeRefreshController === refreshController) {
          activeRefreshController = undefined;
          isRefreshing = false;
        }
      }
    }

    return Promise.reject(error);
  },
);

export const customAxiosInstance = <T>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig,
): Promise<T> => {
  return apiClient({
    ...config,
    ...options,
  }).then((res: AxiosResponse<T>) => res.data);
};

export default customAxiosInstance;
