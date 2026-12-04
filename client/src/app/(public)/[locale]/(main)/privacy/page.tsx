import { pageMetadata, type PublicMetadataProps } from '@/shared/i18n/metadata';

import Link from '@/shared/i18n/LocalizedLink';
import { MdSecurity, MdArrowBack } from 'react-icons/md';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/shared/i18n/types';

const privacyCollectionItems = [
  'account',
  'operatorProfile',
  'employerProfile',
  'billing',
  'technicalLogs',
] as const;
const privacyUsageItems = [
  'matching',
  'verification',
  'subscriptions',
  'notifications',
  'security',
] as const;
const privacySharingItems = ['applications', 'providers', 'legal'] as const;
const privacyRightsItems = ['access', 'deletion'] as const;

export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  return (
    <div
      dir={dir}
      className="flex flex-col w-full bg-background text-foreground"
    >
      {/* Header */}
      <section className="w-full border-b border-border/60 py-10 md:py-16">
        <div className="max-w-4xl mx-auto px-4 md:px-6 space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors cursor-pointer pe-5"
          >
            <MdArrowBack className="text-sm rtl:rotate-180" />
            {t('pages.privacy.back')}
          </Link>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-xs font-mono uppercase tracking-wider">
            <MdSecurity className="text-sm" />
            {t('pages.privacy.badge')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-headline font-bold text-foreground tracking-tight">
            {t('pages.privacy.title')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t('pages.privacy.effective')}
          </p>
        </div>
      </section>

      {/* Main Content Layout */}
      <section className="w-full py-10 md:py-16">
        <div className="max-w-4xl mx-auto px-4 md:px-6 grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Quick Table of Contents (Desktop Sticky) */}
          <aside className="hidden md:block md:col-span-4">
            <div className="sticky top-28 space-y-3 p-4 rounded-xl border border-border/60 bg-card/40">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-muted-foreground">
                {t('pages.privacy.toc')}
              </span>
              <nav className="flex flex-col space-y-2 text-xs">
                <a
                  href="#overview"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.privacy.sections.overview.title')}
                </a>
                <a
                  href="#data-collection"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.privacy.sections.collection.title')}
                </a>
                <a
                  href="#usage"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.privacy.sections.usage.title')}
                </a>
                <a
                  href="#sharing"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.privacy.sections.sharing.title')}
                </a>
                <a
                  href="#cookies"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.privacy.sections.cookies.title')}
                </a>
                <a
                  href="#retention-security"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.privacy.sections.retention.title')}
                </a>
                <a
                  href="#your-rights"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.privacy.sections.rights.title')}
                </a>
                <a
                  href="#contact"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.privacy.sections.contact.title')}
                </a>
              </nav>
            </div>
          </aside>

          {/* Legal Prose Content */}
          <article className="md:col-span-8 space-y-10 text-sm leading-relaxed text-muted-foreground">
            <section id="overview" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.privacy.sections.overview.title')}
              </h2>
              <p>{t('pages.privacy.sections.overview.p1')}</p>
              <p>{t('pages.privacy.sections.overview.p2')}</p>
            </section>

            <section id="data-collection" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.privacy.sections.collection.title')}
              </h2>
              <p>{t('pages.privacy.sections.collection.p1')}</p>
              <ul className="list-disc ps-5 space-y-2">
                <li>
                  {t(
                    `pages.privacy.sections.collection.items.${privacyCollectionItems[0]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.privacy.sections.collection.items.${privacyCollectionItems[1]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.privacy.sections.collection.items.${privacyCollectionItems[2]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.privacy.sections.collection.items.${privacyCollectionItems[3]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.privacy.sections.collection.items.${privacyCollectionItems[4]}`,
                  )}
                </li>
              </ul>
            </section>

            <section id="usage" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.privacy.sections.usage.title')}
              </h2>
              <p>{t('pages.privacy.sections.usage.p1')}</p>
              <ul className="list-disc ps-5 space-y-2">
                <li>
                  {t(
                    `pages.privacy.sections.usage.items.${privacyUsageItems[0]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.privacy.sections.usage.items.${privacyUsageItems[1]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.privacy.sections.usage.items.${privacyUsageItems[2]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.privacy.sections.usage.items.${privacyUsageItems[3]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.privacy.sections.usage.items.${privacyUsageItems[4]}`,
                  )}
                </li>
              </ul>
            </section>

            <section id="sharing" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.privacy.sections.sharing.title')}
              </h2>
              <p>{t('pages.privacy.sections.sharing.p1')}</p>
              <ul className="list-disc ps-5 space-y-2">
                <li>
                  {t(
                    `pages.privacy.sections.sharing.items.${privacySharingItems[0]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.privacy.sections.sharing.items.${privacySharingItems[1]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.privacy.sections.sharing.items.${privacySharingItems[2]}`,
                  )}
                </li>
              </ul>
            </section>

            <section id="cookies" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.privacy.sections.cookies.title')}
              </h2>
              <p>{t('pages.privacy.sections.cookies.p1')}</p>
              <p>{t('pages.privacy.sections.cookies.p2')}</p>
            </section>

            <section id="retention-security" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.privacy.sections.retention.title')}
              </h2>
              <p>{t('pages.privacy.sections.retention.p1')}</p>
              <p>{t('pages.privacy.sections.retention.p2')}</p>
            </section>

            <section id="your-rights" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.privacy.sections.rights.title')}
              </h2>
              <p>{t('pages.privacy.sections.rights.p1')}</p>
              <ul className="list-disc ps-5 space-y-2">
                <li>
                  {t(
                    `pages.privacy.sections.rights.items.${privacyRightsItems[0]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.privacy.sections.rights.items.${privacyRightsItems[1]}`,
                  )}
                </li>
              </ul>
            </section>

            <section id="contact" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.privacy.sections.contact.title')}
              </h2>
              <p>{t('pages.privacy.sections.contact.p1')}</p>
              <p className="p-4 rounded-lg bg-card border border-border/60 text-xs sm:text-sm font-mono">
                {t('pages.privacy.sections.contact.emailLabel')}:{' '}
                <Link
                  href="mailto:legal@technically.com"
                  className="text-primary hover:underline font-mono"
                >
                  legal@technically.com
                </Link>
                <br />
                {t('pages.privacy.sections.contact.generalLabel')}:{' '}
                <Link href="/contact" className="text-primary hover:underline">
                  technically.com/contact
                </Link>
              </p>
            </section>
          </article>
        </div>
      </section>
    </div>
  );
}

export async function generateMetadata(props: PublicMetadataProps) {
  return pageMetadata('privacy', '/privacy', props);
}
