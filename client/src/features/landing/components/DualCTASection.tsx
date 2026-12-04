import {
  MdCheckCircle,
  MdArrowForward,
  MdTaskAlt,
  MdEngineering,
  MdFactory,
} from 'react-icons/md';
import { Button } from '@/shared/components/ui/Button';
import Link from '@/shared/i18n/LocalizedLink';
import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/shared/i18n/types';

export async function DualCTASection({ locale }: { locale: Locale }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  return (
    <section
      dir={dir}
      className="w-full border-t border-border/60 bg-cta-section py-space-3xl"
    >
      <div className="mx-auto max-w-360 px-margin-mobile lg:px-margin-desktop">
        <div className="grid grid-cols-1 gap-gutter-desktop lg:grid-cols-2">
          {/* Operator */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-xl border border-cta-card-border bg-cta-operator-card p-space-2xl shadow-lg shadow-blue-950/20 dark:shadow-slate-400/20">
            <div className="pointer-events-none absolute inset-y-0 end-0 w-full sm:w-[65%] lg:w-[70%] xl:w-[75%]">
              <Image
                src="/images/operator.webp"
                alt={t('pages.home.cta.operatorImageAlt')}
                fill
                sizes="(max-width: 1024px) 45vw, 25vw, 10vw"
                className="object-cover object-center"
              />

              <div className="absolute inset-0 bg-linear-to-r rtl:bg-linear-to-l from-cta-operator-card via-cta-operator-card/40 to-transparent" />
            </div>

            <div className="relative z-10 flex max-w-[78%] sm:max-w-[68%] flex-col gap-space-md">
              <span className="w-fit rounded-full border border-primary/20 bg-primary/10 px-space-md py-space-2xs font-label-spec text-label-spec font-semibold uppercase tracking-wider text-primary">
                {t('pages.home.cta.operatorBadge')}
              </span>

              <h3 className="max-w-[85%] font-headline-lg text-headline-lg font-medium text-foreground">
                {t('pages.home.cta.operatorTitle')}
              </h3>

              <p className="max-w-[75%] font-body-md text-body-md leading-relaxed text-muted-foreground bg-card/40 rounded-lg p-1">
                {t('pages.home.cta.operatorDescription')}
              </p>

              <ul className="flex flex-col gap-space-sm pt-space-xs">
                <li className="flex items-center gap-space-xs">
                  <MdCheckCircle className="shrink-0 text-[20px] text-primary" />
                  <span className="font-body-md text-body-md text-foreground">
                    {t('pages.home.cta.operatorBenefit1')}
                  </span>
                </li>

                <li className="flex items-center gap-space-xs">
                  <MdCheckCircle className="shrink-0 text-[20px] text-primary" />
                  <span className="font-body-md text-body-md text-foreground">
                    {t('pages.home.cta.operatorBenefit2')}
                  </span>
                </li>

                <li className="flex items-center gap-space-xs">
                  <MdCheckCircle className="shrink-0 text-[20px] text-primary" />
                  <span className="font-body-md text-body-md text-foreground">
                    {t('pages.home.cta.operatorBenefit3')}
                  </span>
                </li>
              </ul>
            </div>

            <div className="relative z-10 w-fit pt-space-xl">
              <Link href="/auth?mode=register" className="inline-block">
                <Button
                  className="px-space-xl py-space-md shadow-lg shadow-blue-950/20 active:translate-y-0.5 dark:shadow-black/30"
                  rightIcon={
                    <MdArrowForward className="text-[18px] rtl:rotate-180" />
                  }
                >
                  <span className="font-label-technical text-label-technical font-semibold uppercase tracking-wider">
                    {t('pages.home.cta.operatorAction')}
                  </span>
                </Button>
              </Link>
            </div>

            {/* skill badge */}
            <div className="pointer-events-none absolute bottom-[24%] end-3 z-10 hidden items-center justify-center rounded-xl border border-cta-card-border bg-card/95 p-3 text-primary shadow-lg backdrop-blur-sm sm:flex md:end-5">
              <MdEngineering className="text-2xl text-primary" />
            </div>
          </div>

          {/* Employer */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-xl border border-cta-card-border bg-cta-employer-card p-space-2xl shadow-lg shadow-blue-950/20 dark:shadow-slate-400/20">
            <div className="pointer-events-none absolute inset-y-0 end-0 w-full sm:w-[65%] lg:w-[70%] xl:w-[75%]">
              <Image
                src="/images/manufacturing.webp"
                alt={t('pages.home.cta.employerImageAlt')}
                fill
                sizes="(max-width: 1024px) 55vw, 30vw"
                className="object-cover object-center"
              />

              <div className="absolute inset-0 bg-linear-to-r rtl:bg-linear-to-l from-cta-employer-card via-cta-employer-card/40 to-transparent" />
            </div>

            <div className="relative z-10 flex max-w-[68%] flex-col gap-space-md">
              {' '}
              <span className="w-fit rounded-full border border-primary/20 bg-primary/10 px-space-md py-space-2xs font-label-spec text-label-spec font-semibold uppercase tracking-wider text-primary">
                {t('pages.home.cta.employerBadge')}
              </span>
              <h3 className="max-w-[85%] font-headline-lg text-headline-lg font-medium text-foreground">
                {t('pages.home.cta.employerTitle')}
              </h3>
              <p className="max-w-[75%] font-body-md text-body-md leading-relaxed text-muted-foreground bg-card/40 rounded-lg p-1">
                {t('pages.home.cta.employerDescription')}
              </p>
              <ul className="flex flex-col gap-space-sm pt-space-xs">
                <li className="flex items-center gap-space-xs">
                  <MdTaskAlt className="shrink-0 text-[20px] text-primary" />
                  <span className="font-body-md text-body-md text-foreground">
                    {t('pages.home.cta.employerBenefit1')}
                  </span>
                </li>

                <li className="flex items-center gap-space-xs">
                  <MdTaskAlt className="shrink-0 text-[20px] text-primary" />
                  <span className="font-body-md text-body-md text-foreground">
                    {t('pages.home.cta.employerBenefit2')}
                  </span>
                </li>

                <li className="flex items-center gap-space-xs">
                  <MdTaskAlt className="shrink-0 text-[20px] text-primary" />
                  <span className="font-body-md text-body-md text-foreground">
                    {t('pages.home.cta.employerBenefit3')}
                  </span>
                </li>
              </ul>
            </div>

            <div className="relative z-10 w-fit pt-space-xl">
              <Link href="/auth?mode=register" className="inline-block">
                <Button
                  variant="secondary"
                  className="border border-primary/50 px-space-xl py-space-md hover:border-primary hover:bg-primary/5 active:translate-y-0.5 dark:border-sky-700 dark:hover:border-sky-400 dark:hover:bg-sky-400/10"
                  rightIcon={<MdEngineering className="text-[18px]" />}
                >
                  <span className="font-label-technical text-label-technical font-semibold uppercase tracking-wider">
                    {t('pages.home.cta.employerAction')}
                  </span>
                </Button>
              </Link>
            </div>

            {/* factory badge */}
            <div className="pointer-events-none absolute bottom-[24%] end-3 z-10 hidden items-center justify-center rounded-xl border border-cta-card-border bg-card/95 p-3 text-primary shadow-lg backdrop-blur-sm sm:flex md:end-5">
              <MdFactory className="text-2xl" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
