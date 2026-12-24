import React from 'react';
import { ResetPasswordForm } from '@/features/auth/components/ResetPasswordForm';
import Link from '@/shared/i18n/LocalizedLink';
import { BrandLogo } from '@/shared/components/BrandLogo';

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <Link
        className="flex items-center gap-2 mb-8 group cursor-pointer"
        href="/"
      >
        <BrandLogo
          className="gap-1"
          iconClassName="w-10 h-10 transition-transform group-hover:scale-105"
          textClassName="font-headline text-2xl"
        />
        <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(56,189,248,0.8)]"></span>
      </Link>

      <div className="w-full flex justify-center">
        <ResetPasswordForm />
      </div>
    </div>
  );
}
