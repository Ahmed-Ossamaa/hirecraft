import { privateMetadata } from '@/shared/i18n/private-metadata';
import { AcceptInviteForm } from '@/features/auth/components/AcceptInviteForm';
import Link from '@/shared/i18n/LocalizedLink';
import { BrandLogo } from '@/shared/components/BrandLogo';

export function generateMetadata() {
  return privateMetadata('invite');
}

export default function AcceptInvitePage() {
  return (
    <div className="min-h-screen flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-background relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        {/* Logo Section */}
        <div className="flex justify-center mb-8">
          <Link href="/" className="flex items-center gap-space-sm group">
            <BrandLogo
              className="gap-space-sm"
              iconClassName="w-12 h-12 transition-transform group-hover:scale-105"
              textClassName="font-headline font-bold text-2xl"
            />
          </Link>
        </div>

        {/* Form Container */}
        <AcceptInviteForm />
      </div>
    </div>
  );
}
