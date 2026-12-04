import { pageMetadata, type PublicMetadataProps } from '@/shared/i18n/metadata';

import Link from '@/shared/i18n/LocalizedLink';
import {
  MdMailOutline,
  MdSupportAgent,
  MdFactory,
  MdHelpOutline,
} from 'react-icons/md';
import {
  ContactForm,
  CopyEmailButton,
} from '@/features/contact/components/ContactForm';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/shared/i18n/types';

export default async function ContactPage({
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
      <section className="w-full border-b border-border/60 py-12 md:py-16">
        <div className="max-w-4xl mx-auto px-4 md:px-6 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-xs font-mono uppercase tracking-wider">
            <MdMailOutline className="text-sm" />
            {t('pages.contact.badge')}
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-headline font-bold text-foreground tracking-tight">
            {t('pages.contact.title')}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
            {t('pages.contact.description')}
          </p>
        </div>
      </section>

      <section className="w-full py-10 md:py-16">
        <div className="max-w-5xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Direct Inquiries */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-primary">
                {t('pages.contact.channels')}
              </span>
              <h2 className="text-xl sm:text-2xl font-headline font-bold text-foreground">
                {t('pages.contact.reachTitle')}
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {t('pages.contact.reachDescription')}
              </p>
            </div>

            <div className="space-y-4">
              {/* Plant & Employer Support */}
              <div className="p-4 rounded-xl bg-card border border-border/60 space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                    <MdFactory className="text-lg" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      {t('pages.contact.plantsTitle')}
                    </h3>
                    <p className="text-[11px] text-muted-foreground">
                      {t('pages.contact.plantsDescription')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-border/40 text-xs">
                  <a
                    href="mailto:plants@technically.com"
                    className="text-primary hover:underline font-mono"
                  >
                    plants@technically.com
                  </a>
                  <CopyEmailButton email="plants@technically.com" />
                </div>
              </div>

              {/* Operator & Candidate Support */}
              <div className="p-4 rounded-xl bg-card border border-border/60 space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                    <MdSupportAgent className="text-lg" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      {t('pages.contact.operatorsTitle')}
                    </h3>
                    <p className="text-[11px] text-muted-foreground">
                      {t('pages.contact.operatorsDescription')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-border/40 text-xs">
                  <a
                    href="mailto:operators@technically.com"
                    className="text-primary hover:underline font-mono"
                  >
                    operators@technically.com
                  </a>
                  <CopyEmailButton email="operators@technically.com" />
                </div>
              </div>

              {/* privacy Inquiries */}
              <div className="p-4 rounded-xl bg-card border border-border/60 space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                    <MdMailOutline className="text-lg" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      {t('pages.contact.legalTitle')}
                    </h3>
                    <p className="text-[11px] text-muted-foreground">
                      {t('pages.contact.legalDescription')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-border/40 text-xs">
                  <a
                    href="mailto:legal@technically.com"
                    className="text-primary hover:underline font-mono"
                  >
                    legal@technically.com
                  </a>
                  <CopyEmailButton email="legal@technically.com" />
                </div>
              </div>
            </div>

            {/* Quick FAQ notice */}
            <div className="p-4 rounded-xl bg-card/40 border border-border/60 flex items-start gap-3">
              <MdHelpOutline className="text-primary text-xl shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-semibold text-foreground">
                  {t('pages.contact.quickTitle')}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {t('pages.contact.quickDescription')}{' '}
                  <Link
                    href="/faq"
                    className="text-primary hover:underline font-medium"
                  >
                    {t('pages.contact.faq')}
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}

export async function generateMetadata(props: PublicMetadataProps) {
  return pageMetadata('contact', '/contact', props);
}
