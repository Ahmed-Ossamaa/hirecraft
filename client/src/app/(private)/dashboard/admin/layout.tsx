import { MessageScope } from '@/shared/i18n/MessageScope';
import AdminGuard from './AdminGuard';
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <MessageScope scope="admin">
      <AdminGuard>{children}</AdminGuard>
    </MessageScope>
  );
}
