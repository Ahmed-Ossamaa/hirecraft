'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from '@/shared/i18n/LocalizedLink';
import { useLocalizedRouter as useRouter } from '@/shared/i18n/useLocalizedRouter';
import { useTheme } from 'next-themes';
import {
  MdDarkMode,
  MdLightMode,
  MdSearch,
  MdMenu,
  MdClose,
} from 'react-icons/md';
import { Button } from '@/shared/components/ui/Button';
import { useAuthStore } from '@/shared/stores/auth-store';
import { UserDropdown } from './UserDropdown';
import { LanguageToggle } from './LanguageToggle';
import { useTranslations } from 'next-intl';
import { BrandLogo } from '@/shared/components/BrandLogo';

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export const Navbar: React.FC = () => {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations();
  const isClientHydrated = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAuthInitialized = useAuthStore((state) => state.isHydrated);

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  const handleSearch = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const input = form.elements.namedItem('search') as HTMLInputElement;
    if (input && input.value.trim()) {
      router.push(`/jobs?search=${encodeURIComponent(input.value.trim())}`);
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <header className="fixed top-0 w-full z-50 bg-background/90 backdrop-blur-sm shadow-lg shadow-black/20">
      <div className="h-16 md:h-20 max-w-360 mx-auto px-4  flex items-center justify-between gap-4">
        {/* Left Side: Logo & nav Links */}
        <div className="flex items-center gap-6 lg:gap-space-2xl">
          <Link
            className="flex items-center gap-space-2xs group cursor-pointer"
            href="/"
          >
            <BrandLogo
              iconClassName="w-9 h-9 md:w-10 md:h-10 transition-transform group-hover:scale-105"
              textClassName="font-headline-sm text-lg text-foreground tracking-tight"
            />
            <span className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(56,189,248,0.8)]"></span>
          </Link>

          {/* Desktop & Tablet Nav */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-space-xl">
            <Link
              className="text-muted-foreground hover:text-foreground transition-colors font-body-md text-sm lg:text-body-md cursor-pointer"
              href="/jobs"
            >
              {t('nav.browseJobs')}
            </Link>
            <Link
              className="text-muted-foreground hover:text-foreground transition-colors font-body-md text-sm lg:text-body-md cursor-pointer"
              href="/companies"
            >
              {t('nav.companies')}
            </Link>
            <Link
              className="text-muted-foreground hover:text-foreground transition-colors font-body-md text-sm lg:text-body-md cursor-pointer"
              href="/pricing"
            >
              {t('nav.pricing')}
            </Link>
          </nav>
        </div>

        {/*Search Input (Desktop & Tablet) */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex items-center relative flex-1 max-w-xs min-w-30 lg:max-w-sm mx-2 lg:mx-4"
        >
          <input
            name="search"
            type="text"
            placeholder={t('nav.searchJobsPlaceholder')}
            className="w-full bg-card-hover/80 border border-border text-foreground font-body-sm text-sm rounded-full ps-4 pe-10 py-1.5 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-muted-foreground placeholder:text-xs shadow-inner"
          />
          <button
            type="submit"
            className="absolute end-3 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
            aria-label={t('nav.search')}
          >
            <MdSearch className="text-[18px]" />
          </button>
        </form>

        {/* Right Side: Theme Toggle & Language Toggle & Auth Actions & Mobile Menu Toggle */}
        <div className="ms-auto flex shrink-0 items-center justify-end gap-2 ">
          {/* Language Toggle */}
          <LanguageToggle />

          <div className="w-8 h-8 md:w-9 md:h-9 shrink-0">
            {isClientHydrated ? (
              <button
                onClick={toggleTheme}
                className="flex items-center justify-center w-full h-full rounded-lg bg-card-hover border border-border text-muted-foreground hover:text-primary hover:border-primary/60 transition-all cursor-pointer shadow-sm"
                aria-label={t('nav.toggleTheme')}
              >
                {resolvedTheme === 'dark' ? (
                  <MdLightMode className="text-[16px] md:text-[18px]" />
                ) : (
                  <MdDarkMode className="text-[16px] md:text-[18px]" />
                )}
              </button>
            ) : (
              <div
                aria-hidden="true"
                className="w-full h-full rounded-lg bg-card-hover border border-border opacity-50"
              />
            )}
          </div>

          <div className="flex items-center justify-end w-8 h-8 md:w-auto md:h-9 shrink-0">
            {!isAuthInitialized ? (
              <div
                aria-hidden="true"
                className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-card-hover border border-border opacity-50"
              />
            ) : isAuthenticated ? (
              <UserDropdown showName={false} />
            ) : (
              <Button
                variant="secondary"
                className="hidden md:flex md:w-32 h-full whitespace-nowrap uppercase tracking-wider px-3 md:px-space-md py-1.5 md:py-space-xs text-xs md:text-sm"
                onClick={() => router.push('/auth')}
              >
                {t('nav.signIn')}
              </Button>
            )}
          </div>

          {/* Mobile Menu Toggle (Visible only on mobile) */}
          <button
            className="md:hidden flex items-center justify-center w-8 h-8 rounded-lg text-foreground hover:bg-card-hover transition-colors cursor-pointer"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={t('nav.toggleMobileMenu')}
          >
            {isMobileMenuOpen ? (
              <MdClose className="text-[22px]" />
            ) : (
              <MdMenu className="text-[22px]" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-16 start-0 w-full bg-background/97 backdrop-blur-3xl border-b border-border shadow-xl flex flex-col px-4 py-6 gap-6 z-99">
          <form
            onSubmit={handleSearch}
            className="flex items-center relative w-full"
          >
            <input
              name="search"
              type="text"
              placeholder={t('nav.searchJobsPlaceholder')}
              className="w-full bg-card-hover/80 border border-border text-foreground font-body-sm text-sm rounded-full ps-4 pe-10 py-2.5 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-muted-foreground placeholder:text-xs shadow-inner"
            />
            <button
              type="submit"
              className="absolute end-3 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
              aria-label={t('nav.search')}
            >
              <MdSearch className="text-[20px]" />
            </button>
          </form>

          <nav className="flex flex-col gap-2 px-2">
            <Link
              className="text-foreground hover:text-primary hover:bg-card-hover px-3 py-2 rounded-lg transition-colors font-body-lg font-medium cursor-pointer"
              href="/jobs"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {t('nav.browseJobs')}
            </Link>
            <Link
              className="text-foreground hover:text-primary hover:bg-card-hover px-3 py-2 rounded-lg transition-colors font-body-lg font-medium cursor-pointer"
              href="/companies"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {t('nav.companies')}
            </Link>
            <Link
              className="text-foreground hover:text-primary hover:bg-card-hover px-3 py-2 rounded-lg transition-colors font-body-lg font-medium cursor-pointer"
              href="/pricing"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {t('nav.pricing')}
            </Link>
          </nav>

          {isAuthInitialized && !isAuthenticated && (
            <>
              <div className="w-full h-px bg-border/60"></div>
              <div className="flex flex-col gap-3">
                <Button
                  variant="secondary"
                  className="w-full uppercase tracking-wider py-3"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    router.push('/auth');
                  }}
                >
                  {t('nav.signIn')}
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </header>
  );
};
