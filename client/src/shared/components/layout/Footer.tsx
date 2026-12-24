import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/shared/i18n/types';
import Link from '@/shared/i18n/LocalizedLink';
import { BrandLogo } from '@/shared/components/BrandLogo';

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale });
  return (
    <footer className="w-full bg-background border-t border-border/60 mt-auto">
      <div className="max-w-360 mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left: Brand */}
        <div className="flex items-center gap-3">
          <BrandLogo
            className="gap-2"
            iconClassName="w-7 h-7"
            textClassName="font-headline-sm text-headline-sm"
          />
          <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
          <span className="text-border">|</span>
          <p className="text-xs text-muted-foreground">{t('footer.tagline')}</p>
        </div>

        {/* Right : Links*/}
        <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-6 gap-y-2 text-xs text-muted-foreground">
          <Link href="/about" className="hover:text-primary transition-colors">
            {t('footer.about')}
          </Link>
          <Link href="/faq" className="hover:text-primary transition-colors">
            {t('footer.faq')}
          </Link>
          <Link
            href="/privacy"
            className="hover:text-primary transition-colors"
          >
            {t('footer.privacy')}
          </Link>
          <Link href="/terms" className="hover:text-primary transition-colors">
            {t('footer.terms')}
          </Link>
          <Link
            href="/contact"
            className="hover:text-primary transition-colors"
          >
            {t('footer.contact')}
          </Link>
          <span className="text-border hidden sm:inline">|</span>
          <span>© 2026 Technically</span>
        </div>
      </div>
    </footer>
  );
}
