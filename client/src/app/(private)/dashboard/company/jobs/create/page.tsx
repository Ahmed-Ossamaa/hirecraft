'use client';

import { JobForm } from '@/features/jobs/components/employer/JobForm';
import { MdAdd } from 'react-icons/md';
import { useTranslations } from 'next-intl';

export default function CreateJobPage() {
  const t = useTranslations();
  return (
    <div className="flex-1 flex flex-col py-2 w-full max-w-4xl mx-auto space-y-6 mb-5">
      <div className="flex items-center gap-3 pb-2">
        <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
          <MdAdd className="text-xl" />
        </div>
        <div>
          <h1 className="text-2xl font-headline font-semibold text-foreground tracking-tight">
            {t('dashboard.postNewJob')}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {t('dashboard.postNewJobDescription')}
          </p>
        </div>
      </div>

      <JobForm />
    </div>
  );
}
