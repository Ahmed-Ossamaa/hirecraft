import { create } from "zustand";
import { setClientCookie, removeClientCookie } from "../lib/cookies";
import { User } from "../api/generated/model";
import { AUTH_COOKIES } from "../constants/auth";

interface AuthState {
  user: User | null;
  organizationId: string | null;
  companyRole: string | null;
  isAuthenticated: boolean;
  accessToken: string | null;
  isHydrated: boolean;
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
  user: null,
  organizationId: null,
  companyRole: null,
  isAuthenticated: false,
  accessToken: null,
  isHydrated: false,

  setAuth: (user = null, orgId = null, role = null, accessToken) => {
    setClientCookie(AUTH_COOKIES.HAS_SESSION, "true");
    set((state) => ({
      user,
      organizationId: orgId,
      companyRole: role,
      isAuthenticated: true,
      isHydrated: true,
      accessToken:
        accessToken !== undefined
          ? accessToken
          : state.user?.id === user?.id
            ? state.accessToken
            : null,
    }));
  },

  setAccessToken: (accessToken) => set({ accessToken }),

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
    set({
      user: null,
      organizationId: null,
      companyRole: null,
      isAuthenticated: false,
      accessToken: null,
      isHydrated: true,
    });
  },
}));
