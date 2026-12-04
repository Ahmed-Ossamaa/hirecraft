import { privateMetadata } from '@/shared/i18n/private-metadata';
import { EmployerJobsList } from '@/features/jobs/components/employer/EmployerJobsList';

export function generateMetadata() {
  return privateMetadata('jobs');
}

export default function EmployerJobsPage() {
  return (
    <div className="flex-1 flex flex-col py-2 w-full max-w-5xl mx-auto space-y-6 mb-5">
      <EmployerJobsList />
    </div>
  );
}
