import { MessageScope } from '@/shared/i18n/MessageScope';
export default function Layout({ children }: { children: React.ReactNode }) {
  return <MessageScope scope="applications">{children}</MessageScope>;
}
