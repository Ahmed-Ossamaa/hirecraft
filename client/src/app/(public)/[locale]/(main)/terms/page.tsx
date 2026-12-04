import { pageMetadata, type PublicMetadataProps } from '@/shared/i18n/metadata';

import Link from '@/shared/i18n/LocalizedLink';
import { MdGavel, MdArrowBack } from 'react-icons/md';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/shared/i18n/types';

const termsEligibilityItems = [
  'accuracy',
  'credentials',
  'unauthorizedAccess',
] as const;
const termsCandidateItems = [
  'experience',
  'profileAccuracy',
  'noGuarantee',
] as const;
const termsEmployerItems = [
  'realOpportunities',
  'requirements',
  'fairHiring',
] as const;
const termsBillingItems = ['payment', 'activeLimits', 'cancellation'] as const;
const termsProhibitedItems = [
  'scraping',
  'malware',
  'impersonation',
  'spam',
] as const;

export default async function TermsOfServicePage({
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
            {t('pages.terms.back')}
          </Link>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-xs font-mono uppercase tracking-wider">
            <MdGavel className="text-sm" />
            {t('pages.terms.badge')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-headline font-bold text-foreground tracking-tight">
            {t('pages.terms.title')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t('pages.terms.effective')}
          </p>
        </div>
      </section>

      {/* Main Content Layout */}
      <section className="w-full py-10 md:py-16">
        <div className="max-w-4xl mx-auto px-4 md:px-6 grid grid-cols-1 md:grid-cols-12 gap-10">
          {/*Table of Contents */}
          <aside className="hidden md:block md:col-span-4">
            <div className="sticky top-28 space-y-3 p-4 rounded-xl border border-border/60 bg-card/40">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-muted-foreground">
                {t('pages.terms.toc')}
              </span>
              <nav className="flex flex-col space-y-2 text-xs">
                <a
                  href="#acceptance"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.terms.sections.acceptance.title')}
                </a>
                <a
                  href="#eligibility"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.terms.sections.eligibility.title')}
                </a>
                <a
                  href="#operator-rules"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.terms.sections.candidate.title')}
                </a>
                <a
                  href="#employer-rules"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.terms.sections.employer.title')}
                </a>
                <a
                  href="#billing"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.terms.sections.billing.title')}
                </a>
                <a
                  href="#prohibited"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.terms.sections.prohibited.title')}
                </a>
                <a
                  href="#intellectual-property"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.terms.sections.intellectual.title')}
                </a>
                <a
                  href="#disclaimers"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.terms.sections.disclaimers.title')}
                </a>
                <a
                  href="#termination"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.terms.sections.termination.title')}
                </a>
                <a
                  href="#contact-terms"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('pages.terms.sections.contact.title')}
                </a>
              </nav>
            </div>
          </aside>

          {/* Legal Prose Content */}
          <article className="md:col-span-8 space-y-10 text-sm leading-relaxed text-muted-foreground">
            <section id="acceptance" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.terms.sections.acceptance.title')}
              </h2>
              <p>{t('pages.terms.sections.acceptance.p1')}</p>
              <p>{t('pages.terms.sections.acceptance.p2')}</p>
            </section>

            <section id="eligibility" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.terms.sections.eligibility.title')}
              </h2>
              <p>{t('pages.terms.sections.eligibility.p1')}</p>
              <ul className="list-disc ps-5 space-y-2">
                <li>
                  {t(
                    `pages.terms.sections.eligibility.items.${termsEligibilityItems[0]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.terms.sections.eligibility.items.${termsEligibilityItems[1]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.terms.sections.eligibility.items.${termsEligibilityItems[2]}`,
                  )}
                </li>
              </ul>
            </section>

            <section id="operator-rules" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.terms.sections.candidate.title')}
              </h2>
              <p>{t('pages.terms.sections.candidate.p1')}</p>
              <ul className="list-disc ps-5 space-y-2">
                <li>
                  {t(
                    `pages.terms.sections.candidate.items.${termsCandidateItems[0]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.terms.sections.candidate.items.${termsCandidateItems[1]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.terms.sections.candidate.items.${termsCandidateItems[2]}`,
                  )}
                </li>
              </ul>
            </section>

            <section id="employer-rules" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.terms.sections.employer.title')}
              </h2>
              <p>{t('pages.terms.sections.employer.p1')}</p>
              <ul className="list-disc ps-5 space-y-2">
                <li>
                  {t(
                    `pages.terms.sections.employer.items.${termsEmployerItems[0]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.terms.sections.employer.items.${termsEmployerItems[1]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.terms.sections.employer.items.${termsEmployerItems[2]}`,
                  )}
                </li>
              </ul>
            </section>

            <section id="billing" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.terms.sections.billing.title')}
              </h2>
              <p>{t('pages.terms.sections.billing.p1')}</p>
              <ul className="list-disc ps-5 space-y-2">
                <li>
                  {t(
                    `pages.terms.sections.billing.items.${termsBillingItems[0]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.terms.sections.billing.items.${termsBillingItems[1]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.terms.sections.billing.items.${termsBillingItems[2]}`,
                  )}
                </li>
              </ul>
            </section>

            <section id="prohibited" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.terms.sections.prohibited.title')}
              </h2>
              <p>{t('pages.terms.sections.prohibited.p1')}</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  {t(
                    `pages.terms.sections.prohibited.items.${termsProhibitedItems[0]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.terms.sections.prohibited.items.${termsProhibitedItems[1]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.terms.sections.prohibited.items.${termsProhibitedItems[2]}`,
                  )}
                </li>
                <li>
                  {t(
                    `pages.terms.sections.prohibited.items.${termsProhibitedItems[3]}`,
                  )}
                </li>
              </ul>
            </section>

            <section id="intellectual-property" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.terms.sections.intellectual.title')}
              </h2>
              <p>{t('pages.terms.sections.intellectual.p1')}</p>
              <p>{t('pages.terms.sections.intellectual.p2')}</p>
            </section>

            <section id="disclaimers" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.terms.sections.disclaimers.title')}
              </h2>
              <p>{t('pages.terms.sections.disclaimers.p1')}</p>
              <p>{t('pages.terms.sections.disclaimers.p2')}</p>
            </section>

            <section id="termination" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.terms.sections.termination.title')}
              </h2>
              <p>{t('pages.terms.sections.termination.p1')}</p>
            </section>

            <section id="contact-terms" className="space-y-3">
              <h2 className="text-xl font-headline font-bold text-foreground">
                {t('pages.terms.sections.contact.title')}
              </h2>
              <p>{t('pages.terms.sections.contact.p1')}</p>
              <p className="p-4 rounded-lg bg-card border border-border/60 text-xs sm:text-sm font-mono">
                {t('pages.terms.sections.contact.emailLabel')}:{' '}
                <Link
                  href="mailto:legal@technically.com"
                  className="text-primary hover:underline font-mono"
                >
                  legal@technically.com
                </Link>
                <br />
                {t('pages.terms.sections.contact.generalLabel')}:{' '}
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
  return pageMetadata('terms', '/terms', props);
}
