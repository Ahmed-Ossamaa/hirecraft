"use client";

import React from "react";
import Link from "@/shared/i18n/LocalizedLink";
import { usePathname } from "next/navigation";
import {
  MdWorkOutline,
  MdBookmarkBorder,
  MdBusiness,
  MdGroup,
  MdPostAdd,
  MdDashboard,
  MdWorkspacePremium,
  MdBarChart,
  MdPrecisionManufacturing,
  MdPersonSearch,
  MdMailOutline,
} from "react-icons/md";
import { useAuthStore } from "@/shared/stores/auth-store";
import { UserUserType } from "@/shared/api/generated/model";
import { useTranslations, useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { getHasUnreadMessages } from "@/features/messages/api/messages";
import {
  messagingFreshness,
  useMessageScope,
} from "@/features/messages/query-state";

export interface NavItem {
  label: string;
  translationKey: string;
  href: string;
  icon: React.ReactNode;
}

export const adminNav: NavItem[] = [
  {
    label: "Overview",
    translationKey: "nav.overview",
    href: "/dashboard/admin",
    icon: <MdDashboard className="text-lg" />,
  },
  {
    label: "Analytics",
    translationKey: "nav.analytics",
    href: "/dashboard/admin/analytics",
    icon: <MdBarChart className="text-lg" />,
  },
  {
    label: "Users",
    translationKey: "nav.users",
    href: "/dashboard/admin/users",
    icon: <MdGroup className="text-lg" />,
  },
  {
    label: "Companies",
    translationKey: "nav.companies",
    href: "/dashboard/admin/companies",
    icon: <MdBusiness className="text-lg" />,
  },
  {
    label: "Job Moderation",
    translationKey: "nav.jobModeration",
    href: "/dashboard/admin/jobs",
    icon: <MdWorkOutline className="text-lg" />,
  },
  {
    label: "Machines",
    translationKey: "nav.machinery",
    href: "/dashboard/admin/machines",
    icon: <MdPrecisionManufacturing className="text-lg" />,
  },
  {
    label: "Subscriptions",
    translationKey: "nav.subscriptions",
    href: "/dashboard/admin/billing",
    icon: <MdWorkspacePremium className="text-lg" />,
  },
  {
    label: "Messages",
    translationKey: "nav.messages",
    href: "/dashboard/messages",
    icon: <MdMailOutline className="text-lg" />,
  },
];

export const candidateNav: NavItem[] = [
  {
    label: "Applications",
    translationKey: "nav.applications",
    href: "/dashboard/applications",
    icon: <MdWorkOutline className="text-lg" />,
  },
  {
    label: "Saved Jobs",
    translationKey: "nav.savedJobs",
    href: "/dashboard/saved-jobs",
    icon: <MdBookmarkBorder className="text-lg" />,
  },
  {
    label: "Browse Jobs",
    translationKey: "nav.browseJobs",
    href: "/jobs",
    icon: <MdDashboard className="text-lg" />,
  },
  {
    label: "Messages",
    translationKey: "nav.messages",
    href: "/dashboard/messages",
    icon: <MdMailOutline className="text-lg" />,
  },
];

export const employerNav: NavItem[] = [
  {
    label: "Company",
    translationKey: "nav.companyProfile",
    href: "/dashboard/company",
    icon: <MdBusiness className="text-lg" />,
  },
  {
    label: "Job Postings",
    translationKey: "nav.jobPostings",
    href: "/dashboard/company/jobs",
    icon: <MdPostAdd className="text-lg" />,
  },
  {
    label: "Find Candidates",
    translationKey: "nav.findCandidates",
    href: "/dashboard/company/candidates",
    icon: <MdPersonSearch className="text-lg" />,
  },
  {
    label: "Team",
    translationKey: "nav.team",
    href: "/dashboard/company/members",
    icon: <MdGroup className="text-lg" />,
  },
  {
    label: "Machine Analytics",
    translationKey: "nav.machinery",
    href: "/dashboard/company/analytics",
    icon: <MdPrecisionManufacturing className="text-lg" />,
  },
  {
    label: "Plans & Billing",
    translationKey: "nav.plansAndBilling",
    href: "/dashboard/company/billing",
    icon: <MdWorkspacePremium className="text-lg" />,
  },
  {
    label: "Browse Jobs",
    translationKey: "nav.browseJobs",
    href: "/jobs",
    icon: <MdDashboard className="text-lg" />,
  },
  {
    label: "Messages",
    translationKey: "nav.messages",
    href: "/dashboard/messages",
    icon: <MdMailOutline className="text-lg" />,
  },
];

interface SidebarNavProps {
  collapsed: boolean;
}

export function SidebarNav({ collapsed }: SidebarNavProps) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const t = useTranslations();
  const scope = useMessageScope();
  const unreadMessages = useQuery({
    queryKey: [...scope, "has-unread"],
    queryFn: ({ signal }) => getHasUnreadMessages(signal),
    enabled: !!user,
    ...messagingFreshness,
  });

  const navItems =
    user?.userType === UserUserType.PLATFORM_ADMIN
      ? adminNav
      : user?.userType === UserUserType.EMPLOYER
        ? employerNav
        : candidateNav;

  const isActive = (href: string) => {
    if (href === "/jobs") return pathname === "/jobs";
    if (href === "/dashboard/company") return pathname === href;
    if (href === "/dashboard/admin") return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
      {navItems.map((item) => {
        const active = isActive(item.href);
        const translatedLabel = t(item.translationKey);
        const label = translatedLabel || item.label;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`
              relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
              transition-colors duration-150
              ${
                active
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-card-hover border border-transparent"
              }
              ${collapsed ? "justify-center px-0" : ""}
            `}
            title={collapsed ? label : undefined}
          >
            <span className="shrink-0">{item.icon}</span>
            {!collapsed && <span className="truncate">{label}</span>}
            {item.href === "/dashboard/messages" &&
              unreadMessages.data?.data.hasUnread && (
                <span
                  aria-label={t("nav.unreadMessages")}
                  className={`h-2.5 w-2.5 rounded-full bg-red-500 ${collapsed ? "absolute end-1 top-1" : "ms-auto"}`}
                />
              )}
          </Link>
        );
      })}
    </nav>
  );
}
