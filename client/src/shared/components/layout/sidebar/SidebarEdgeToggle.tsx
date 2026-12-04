'use client';

import React from 'react';
import { MdChevronLeft, MdChevronRight } from 'react-icons/md';
import { useTranslations, useLocale } from 'next-intl';

interface SidebarEdgeToggleProps {
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
}

export function SidebarEdgeToggle({
  collapsed,
  setCollapsed,
}: SidebarEdgeToggleProps) {
  const t = useTranslations();
  const label = t(collapsed ? 'nav.expandSidebar' : 'nav.collapseSidebar');

  return (
    <button
      onClick={() => setCollapsed((prev) => !prev)}
      aria-label={label}
      title={label}
      className="absolute -end-3 top-1/2 -translate-y-1/2 z-50 w-6 h-6 rounded-full bg-card/50 border border-border/80 shadow-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/60 hover:bg-card-hover transition-all cursor-pointer ring-[0.0625rem] ring-primary/20 focus:outline-none focus:ring-1 focus:ring-primary"
    >
      {collapsed ? (
        <MdChevronRight className="text-sm rtl:rotate-180" />
      ) : (
        <MdChevronLeft className="text-sm rtl:rotate-180" />
      )}
    </button>
  );
}
