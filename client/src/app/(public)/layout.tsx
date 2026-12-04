import '@/app/globals.css';
import { cairo } from '@/shared/components/layout/document-font';
import { PublicDocument } from '@/shared/components/layout/PublicDocument';
export default function PublicRoot({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PublicDocument fontClass={cairo.variable}>{children}</PublicDocument>;
}
