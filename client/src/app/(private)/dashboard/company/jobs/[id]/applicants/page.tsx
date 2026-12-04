import { privateMetadata } from '@/shared/i18n/private-metadata';
import { JobApplicantsView } from '@/features/jobs/components/applicants/JobApplicantsView';

export function generateMetadata() {
  return privateMetadata('applicants');
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function JobApplicantsPage(props: PageProps) {
  const { id: jobId } = await props.params;

  return <JobApplicantsView jobId={jobId} />;
}
