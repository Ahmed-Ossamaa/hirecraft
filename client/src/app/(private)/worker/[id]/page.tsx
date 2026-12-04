import { cookies } from 'next/headers';
import { getTranslations } from 'next-intl/server';
import { LOCALE_COOKIE } from '@/shared/i18n/routing';
import { Metadata } from 'next';
import { fetchServer } from '@/shared/lib/ssr-fetch';
import { WorkerProfile } from '@/shared/api/generated/model';
import { WorkerProfilePreview } from '@/features/worker-profiles/components/WorkerProfilePreview';
import { WorkerProfileNotFound } from '@/features/worker-profiles/components/WorkerProfileNotFound';
import { FloatingBackButton } from '@/shared/components/ui/FloatingBackButton';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { id } = await props.params;
  const locale =
    (await cookies()).get(LOCALE_COOKIE)?.value === 'ar' ? 'ar' : 'en';
  const res = await fetchServer<{ data: WorkerProfile }>(
    `/api/v1/worker-profiles/${id}`,
  );
  const profile = res?.data;
  const t = await getTranslations({
    locale,
    namespace: 'dashboard.metadata.worker',
  });

  return {
    title: profile
      ? t('title', {
          name: [profile.firstName || t('fallbackName'), profile.lastName]
            .filter(Boolean)
            .join(' '),
        })
      : t('notFound'),
  };
}

export default async function WorkerPublicProfilePage(props: PageProps) {
  const { id } = await props.params;
  const res = await fetchServer<{ data: WorkerProfile }>(
    `/api/v1/worker-profiles/${id}`,
  );
  const profile = res?.data;

  if (!profile) {
    return <WorkerProfileNotFound />;
  }

  return (
    <div className="relative">
      {/* Floating Back Button */}
      <FloatingBackButton />
      <WorkerProfilePreview profile={profile} hideTopMargin={true} />
    </div>
  );
}
