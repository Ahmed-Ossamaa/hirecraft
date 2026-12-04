import { PublicPricingGrid } from '@/features/billing/components/PublicPricingGrid';
import type { Plan } from '@/shared/api/generated/model';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/shared/i18n/types';
import {
  MdHelpOutline,
  MdSecurity,
  MdSpeed,
  MdSupportAgent,
} from 'react-icons/md';

const pricingQuestions = [
  'planChanges',
  'credits',
  'activeJobs',
  'freeCandidates',
] as const;

export async function PricingPageContent({
  initialPlans,
  locale,
}: {
  initialPlans: Plan[];
  locale: Locale;
}) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  return (
    <div
      dir={dir}
      className="flex flex-col w-full bg-background text-foreground selection:bg-primary selection:text-white"
    >
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-160 h-96 bg-primary/8 rounded-full blur-[140px]" />
      </div>

      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 py-10 md:py-15 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h1 className="text-3xl sm:text-5xl font-headline font-bold text-foreground tracking-tight">
            {t('pages.pricing.title')}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            {t('pages.pricing.description')}
          </p>
        </div>

        <PublicPricingGrid initialPlans={initialPlans} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10 border-t border-border/60">
          <div className="flex items-start gap-4 p-5 rounded-2xl bg-card/60 border border-border/60 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <MdSpeed className="text-xl" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-1">
                {t('pages.pricing.fastTitle')}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {t('pages.pricing.fastBody')}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-5 rounded-2xl bg-card/60 border border-border/60 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <MdSecurity className="text-xl" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-1">
                {t('pages.pricing.secureTitle')}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {t('pages.pricing.secureBody')}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-5 rounded-2xl bg-card/60 border border-border/60 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <MdSupportAgent className="text-xl" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-1">
                {t('pages.pricing.supportTitle')}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {t('pages.pricing.supportBody')}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary uppercase tracking-wider">
              <MdHelpOutline className="text-sm" /> {t('pages.pricing.faq')}
            </div>
            <h2 className="text-2xl sm:text-3xl font-headline font-bold text-foreground tracking-tight">
              {t('pages.pricing.faqTitle')}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {pricingQuestions.map((key) => (
              <div
                key={key}
                className="p-5 rounded-2xl bg-card/50 border border-border/60 space-y-2"
              >
                <h3 className="text-sm font-semibold text-foreground">
                  {t(`pages.pricing.questions.${key}.q`)}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {t(`pages.pricing.questions.${key}.a`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
