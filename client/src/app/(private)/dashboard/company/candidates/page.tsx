import { privateMetadata } from '@/shared/i18n/private-metadata';
import { CandidateSearchView } from '@/features/companies/components/candidates/CandidateSearchView';

export function generateMetadata() {
  return privateMetadata('candidates');
}

interface CompanyCandidatesPageProps {
  searchParams: Promise<{ jobId?: string | string[] }>;
}

export default async function CompanyCandidatesPage({
  searchParams,
}: CompanyCandidatesPageProps) {
  const { jobId } = await searchParams;
  const selectedJobId = Array.isArray(jobId) ? jobId[0] : jobId;

  return <CandidateSearchView jobId={selectedJobId} />;
}
