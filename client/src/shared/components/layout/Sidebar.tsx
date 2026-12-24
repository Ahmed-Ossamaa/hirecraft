'use client';

import React from 'react';
import Link from '@/shared/i18n/LocalizedLink';
import { SidebarNav } from './sidebar/SidebarNav';
import { SidebarFooter } from './sidebar/SidebarFooter';
import { SidebarEdgeToggle } from './sidebar/SidebarEdgeToggle';
import { BrandLogo } from '@/shared/components/BrandLogo';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
}

export function Sidebar({ collapsed, setCollapsed }: SidebarProps) {
  return (
    <>
      {/* Mobile backdrop when expanded */}
      {!collapsed && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setCollapsed(true)}
        />
      )}

      <aside
        className={`
          fixed top-0 start-0 z-40 h-screen flex flex-col
          bg-card border-e border-border/60
          transition-all duration-300 ease-in-out
          ${collapsed ? 'w-17' : 'w-60'}
        `}
      >
        {/* Vertically centered edge collapse/expand button */}
        <SidebarEdgeToggle collapsed={collapsed} setCollapsed={setCollapsed} />

        {/* Logo Header */}
        <div className="h-16 flex items-center px-4 border-b border-border/60 shrink-0">
          <Link
            href="/"
            className="flex items-center group w-full"
          >
            <BrandLogo
              text={collapsed ? '' : undefined}
              className="gap-space-xs"
              iconClassName="transition-transform group-hover:scale-105"
              textClassName="whitespace-nowrap overflow-hidden text-ellipsis"
            />
          </Link>
        </div>

        {/* Navigation list */}
        <SidebarNav collapsed={collapsed} />

        {/* User profile & actions footer */}
        <SidebarFooter collapsed={collapsed} />
      </aside>
    </>
  );
}
