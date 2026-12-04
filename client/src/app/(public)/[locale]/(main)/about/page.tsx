import { pageMetadata, type PublicMetadataProps } from '@/shared/i18n/metadata';

import Link from '@/shared/i18n/LocalizedLink';
import {
  MdEngineering,
  MdFactory,
  MdPrecisionManufacturing,
  MdVerified,
  MdArrowForward,
  MdCheckCircle,
} from 'react-icons/md';
import { Button } from '@/shared/components/ui/Button';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/shared/i18n/types';

const aboutStats = [
  'specialization',
  'freeAccess',
  'machineMatching',
  'transparency',
] as const;

const aboutValues = ['respect', 'operationalSpeed', 'trust'] as const;

const aboutOperatorsBenefits = ['directPlacement', 'freeAccess'] as const;

const aboutEmployersBenefits = ['transparentPricing', 'collaboration'] as const;

export default async function AboutPage({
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
      {/* Hero Intro */}
      <section className="w-full border-b border-border/60 py-12 md:py-20">
        <div className="max-w-5xl mx-auto px-4 md:px-6 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-xs font-mono uppercase tracking-wider">
            <MdPrecisionManufacturing className="text-sm" />
            {t('pages.about.badge')}
          </div>
          <h1 className="text-3xl sm:text-5xl font-headline font-bold text-foreground tracking-tight max-w-3xl mx-auto leading-tight">
            {t('pages.about.title')}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {t('pages.about.intro')}
          </p>
        </div>
      </section>

      {/* The Mission & Story */}
      <section className="w-full py-12 md:py-16 border-b border-border/60">
        <div className="max-w-5xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center">
            <div className="space-y-4">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-primary">
                {t('pages.about.missionLabel')}
              </span>
              <h2 className="text-2xl sm:text-3xl font-headline font-bold text-foreground tracking-tight">
                {t('pages.about.missionTitle')}
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                {t('pages.about.mission1')}
              </p>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                {t('pages.about.mission2')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl bg-card border border-border/60 space-y-2">
                <span className="text-2xl font-bold font-mono text-primary">
                  {t(`pages.about.stats.${aboutStats[0]}.value`)}
                </span>
                <h3 className="text-sm font-semibold text-foreground">
                  {t(`pages.about.stats.${aboutStats[0]}.title`)}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {t(`pages.about.stats.${aboutStats[0]}.body`)}
                </p>
              </div>

              <div className="p-5 rounded-xl bg-card border border-border/60 space-y-2">
                <span className="text-2xl font-bold font-mono text-primary">
                  {t(`pages.about.stats.${aboutStats[1]}.value`)}
                </span>
                <h3 className="text-sm font-semibold text-foreground">
                  {t(`pages.about.stats.${aboutStats[1]}.title`)}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {t(`pages.about.stats.${aboutStats[1]}.body`)}
                </p>
              </div>

              <div className="p-5 rounded-xl bg-card border border-border/60 space-y-2">
                <span className="text-2xl font-bold font-mono text-primary">
                  {t(`pages.about.stats.${aboutStats[2]}.value`)}
                </span>
                <h3 className="text-sm font-semibold text-foreground">
                  {t(`pages.about.stats.${aboutStats[2]}.title`)}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {t(`pages.about.stats.${aboutStats[2]}.body`)}
                </p>
              </div>

              <div className="p-5 rounded-xl bg-card border border-border/60 space-y-2">
                <span className="text-2xl font-bold font-mono text-primary">
                  {t(`pages.about.stats.${aboutStats[3]}.value`)}
                </span>
                <h3 className="text-sm font-semibold text-foreground">
                  {t(`pages.about.stats.${aboutStats[3]}.title`)}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {t(`pages.about.stats.${aboutStats[3]}.body`)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="w-full py-12 md:py-16 border-b border-border/60">
        <div className="max-w-5xl mx-auto px-4 md:px-6 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-primary">
              {t('pages.about.valuesLabel')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-headline font-bold text-foreground tracking-tight">
              {t('pages.about.valuesTitle')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-card border border-border/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                <MdEngineering className="text-xl" />
              </div>
              <h3 className="text-base font-semibold text-foreground">
                {t(`pages.about.values.${aboutValues[0]}.title`)}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {t(`pages.about.values.${aboutValues[0]}.body`)}
              </p>
            </div>

            <div className="p-6 rounded-xl bg-card border border-border/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                <MdFactory className="text-xl" />
              </div>
              <h3 className="text-base font-semibold text-foreground">
                {t(`pages.about.values.${aboutValues[1]}.title`)}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {t(`pages.about.values.${aboutValues[1]}.body`)}
              </p>
            </div>

            <div className="p-6 rounded-xl bg-card border border-border/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                <MdVerified className="text-xl" />
              </div>
              <h3 className="text-base font-semibold text-foreground">
                {t(`pages.about.values.${aboutValues[2]}.title`)}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {t(`pages.about.values.${aboutValues[2]}.body`)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Two-Sided Platform Summary */}
      <section className="w-full py-12 md:py-16 border-b border-border/60">
        <div className="max-w-5xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* For Operators */}
            <div className="p-6 md:p-8 rounded-xl bg-card border border-border/60 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="inline-block px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-xs font-mono uppercase tracking-wider">
                  {t('pages.about.operatorsBadge')}
                </span>
                <h3 className="text-xl font-headline font-bold text-foreground">
                  {t('pages.about.operatorsTitle')}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {t('pages.about.operatorsBody')}
                </p>
                <ul className="space-y-2 pt-2 text-xs sm:text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <MdCheckCircle className="text-primary text-base shrink-0" />
                    <span>
                      {t(
                        `pages.about.operatorsBenefits.${aboutOperatorsBenefits[0]}`,
                      )}
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <MdCheckCircle className="text-primary text-base shrink-0" />
                    <span>
                      {t(
                        `pages.about.operatorsBenefits.${aboutOperatorsBenefits[1]}`,
                      )}
                    </span>
                  </li>
                </ul>
              </div>

              <div>
                <Link href="/jobs" className="inline-block">
                  <Button
                    variant="outline"
                    className="cursor-pointer"
                    rightIcon={
                      <MdArrowForward className="text-base rtl:rotate-180" />
                    }
                  >
                    {t('pages.about.operatorsAction')}
                  </Button>
                </Link>
              </div>
            </div>

            {/* For Plants */}
            <div className="p-6 md:p-8 rounded-xl bg-card border border-border/60 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="inline-block px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-xs font-mono uppercase tracking-wider">
                  {t('pages.about.employersBadge')}
                </span>
                <h3 className="text-xl font-headline font-bold text-foreground">
                  {t('pages.about.employersTitle')}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {t('pages.about.employersBody')}
                </p>
                <ul className="space-y-2 pt-2 text-xs sm:text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <MdCheckCircle className="text-primary text-base shrink-0" />
                    <span>
                      {t(
                        `pages.about.employersBenefits.${aboutEmployersBenefits[0]}`,
                      )}
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <MdCheckCircle className="text-primary text-base shrink-0" />
                    <span>
                      {t(
                        `pages.about.employersBenefits.${aboutEmployersBenefits[1]}`,
                      )}
                    </span>
                  </li>
                </ul>
              </div>

              <div>
                <Link href="/pricing" className="inline-block">
                  <Button
                    className="cursor-pointer"
                    rightIcon={
                      <MdArrowForward className="text-base rtl:rotate-180" />
                    }
                  >
                    {t('pages.about.employersAction')}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="w-full py-12 md:py-16">
        <div className="max-w-4xl mx-auto px-4 md:px-6 text-center space-y-5">
          <h2 className="text-2xl sm:text-3xl font-headline font-bold text-foreground tracking-tight">
            {t('pages.about.bottomTitle')}
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
            {t('pages.about.bottomBody')}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link href="/jobs">
              <Button variant="outline" className="cursor-pointer">
                {t('pages.about.findWork')}
              </Button>
            </Link>
            <Link href="/pricing">
              <Button className="cursor-pointer">
                {t('pages.about.hire')}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export function generateMetadata(props: PublicMetadataProps) {
  return pageMetadata('about', '/about', props);
}
