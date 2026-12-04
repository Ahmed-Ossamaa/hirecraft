import { privateMetadata } from '@/shared/i18n/private-metadata';
import { CompanyMachineryAnalytics } from '@/features/companies/components/analytics/CompanyMachineryAnalytics';

export function generateMetadata() {
  return privateMetadata('analytics');
}

export default function CompanyAnalyticsPage() {
  return <CompanyMachineryAnalytics />;
}
