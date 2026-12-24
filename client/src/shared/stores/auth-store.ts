import { create } from "zustand";
import { setClientCookie, removeClientCookie } from "../lib/cookies";
import { User } from "../api/generated/model";
import { AUTH_COOKIES } from "../constants/auth";
import { getAuthTokenClaims } from "../utils/auth-token";

interface AuthState {
  sessionRevision: number;
  user: User | null;
  organizationId: string | null;
  companyRole: string | null;
  isAuthenticated: boolean;
  accessToken: string | null;
  isHydrated: boolean;
  isLoggingOut: boolean;
  setLoggingOut: (isLoggingOut: boolean) => void;
  setAuth: (
    user?: User | null,
    orgId?: string | null,
    role?: string | null,
    accessToken?: string | null,
  ) => void;
  setAccessToken: (accessToken: string | null) => void;
  setUser: (user: User | null) => void;
  setOrganizationId: (orgId: string | null) => void;
  setHydrated: (isHydrated: boolean) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  sessionRevision: 0,
  user: null,
  organizationId: null,
  companyRole: null,
  isAuthenticated: false,
  accessToken: null,
  isHydrated: false,
  isLoggingOut: false,
  setLoggingOut: (isLoggingOut) => set({ isLoggingOut }),

  setAuth: (user = null, orgId = null, role = null, accessToken) => {
    setClientCookie(AUTH_COOKIES.HAS_SESSION, "true");
    set((state) => ({
      sessionRevision:
        !state.isAuthenticated || state.user?.id !== user?.id
          ? state.sessionRevision + 1
          : state.sessionRevision,
      user,
      organizationId: orgId,
      companyRole: role,
      isAuthenticated: true,
      isLoggingOut: false,
      isHydrated: true,
      accessToken:
        accessToken !== undefined
          ? accessToken
          : state.user?.id === user?.id
            ? state.accessToken
            : null,
    }));
  },

  setAccessToken: (accessToken) => {
    const claims = accessToken
      ? getAuthTokenClaims(accessToken)
      : { companyId: null, role: null };
    set({
      accessToken,
      organizationId: claims.companyId,
      companyRole: claims.role,
    });
  },

  setUser: (user) => {
    set({ user });
  },

  setOrganizationId: (orgId) => {
    set({ organizationId: orgId });
  },

  setHydrated: (isHydrated) => {
    set({ isHydrated });
  },

  clearAuth: () => {
    removeClientCookie(AUTH_COOKIES.HAS_SESSION);
    set((state) => ({
      sessionRevision: state.sessionRevision + 1,
      user: null,
      organizationId: null,
      companyRole: null,
      isAuthenticated: false,
      accessToken: null,
      isHydrated: true,
    }));
  },
}));
