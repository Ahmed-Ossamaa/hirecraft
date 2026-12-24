"use client";

import { Sidebar } from "@/shared/components/layout/Sidebar";
import { useAuthStore } from "@/shared/stores/auth-store";
import { usePathname } from "next/navigation";
import { useLocalizedRouter as useRouter } from "@/shared/i18n/useLocalizedRouter";
import { useEffect, useState } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isHydrated, isLoggingOut } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (isHydrated && !isAuthenticated && !isLoggingOut) {
      router.replace(
        `/auth?redirect=${encodeURIComponent(pathname + window.location.search)}`,
      );
    }
  }, [isHydrated, isAuthenticated, isLoggingOut, router, pathname]);

  // Don't render until auth state is fully hydrated and verified
  if (!isHydrated || !isAuthenticated || isLoggingOut) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div
        className={`${collapsed ? "ms-17" : "ms-17 md:ms-60"} transition-all duration-300 flex flex-col min-h-screen`}
      >
        <main className="flex-1 p-3 md:p-6 min-w-0">{children}</main>
      </div>
    </div>
  );
}
