import { privateMetadata } from '@/shared/i18n/private-metadata';
import { BillingDashboardClient } from '@/features/billing/components/BillingDashboardClient';

export function generateMetadata() {
  return privateMetadata('billing');
}

export default function CompanyBillingPage() {
  return <BillingDashboardClient />;
}
