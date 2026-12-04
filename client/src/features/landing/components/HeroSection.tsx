import { MdArrowForward } from 'react-icons/md';
import Image from 'next/image';
import Link from '@/shared/i18n/LocalizedLink';
import { Button } from '@/shared/components/ui/Button';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/shared/i18n/types';

export async function HeroSection({ locale }: { locale: Locale }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  return (
    <section
      dir={dir}
      className="relative w-full overflow-hidden bg-background pb-space-3xl pt-space-2xl border-b border-border/40"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.15),transparent_60%)]"></div>
      <div className="pointer-events-none absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-sky-500/10 blur-[140px]"></div>

      <div className="relative mx-auto max-w-360 px-margin-mobile lg:px-margin-desktop">
        <div className="grid grid-cols-1 gap-gutter-desktop lg:grid-cols-12 lg:items-center">
          <div className="flex flex-col gap-space-lg lg:col-span-7">
            <div className="inline-flex w-fit items-center gap-space-xs rounded-full bg-card border border-border px-space-md py-space-2xs shadow-sm">
              <span className="flex h-2 w-2 relative">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary"></span>
              </span>
              <span className="font-label-spec text-label-spec uppercase tracking-wider text-primary font-semibold select-none">
                {t('pages.home.hero.badge')}
              </span>
            </div>

            <div className="flex flex-col gap-space-xs">
              <h1 className="font-headline-lg text-headline-lg lg:font-display-hero lg:text-display-hero tracking-tight text-foreground">
                {t('pages.home.hero.title')}
              </h1>
              <p className="font-body-lg text-body-lg text-muted-foreground max-w-xl">
                {t('pages.home.hero.description')}
              </p>
            </div>

            <div className="mt-space-xs">
              <Link href="/jobs" className="inline-block">
                <Button
                  id="search-btn"
                  rightIcon={
                    <MdArrowForward className="text-[18px] rtl:rotate-180" />
                  }
                >
                  <span className="font-label-technical text-label-technical tracking-wider uppercase font-semibold">
                    {t('pages.home.hero.browse')}
                  </span>
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <div className="overflow-hidden rounded-xl bg-card  shadow-foreground/20 shadow-md">
              <div className="relative h-96 w-full">
                <Image
                  alt={t('pages.home.hero.imageAlt')}
                  className="object-cover shadow-lg shadow-amber-950/40"
                  src="/images/sqr_img_39.jpg"
                  fill
                  sizes="500px"
                  priority
                  fetchPriority="high"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
