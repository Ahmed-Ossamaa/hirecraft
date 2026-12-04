import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';
export const {
  Link: PublicLink,
  useRouter: usePublicRouter,
  getPathname,
} = createNavigation(routing);
