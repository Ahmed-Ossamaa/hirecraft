'use client';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { usePublicRouter } from './navigation';
import { isPublicPath, pathLocale, isPrivatePath } from './routing';
import { persistActivePublicLocale } from './preference';
export function useLocalizedRouter() {
  const router = useRouter();
  const publicRouter = usePublicRouter();
  return useMemo(() => {
    function navigate(
      method: 'push' | 'replace' | 'prefetch',
      href: string,
      options?: { scroll?: boolean },
    ) {
      const path = href.split(/[?#]/)[0];
      const locale = pathLocale(path);
      const bare = locale ? path.slice(3) || '/' : path;
      if (isPublicPath(bare)) {
        const target = locale ? href.slice(3) || '/' : href;
        return publicRouter[method](target, {
          ...options,
          ...(locale ? { locale } : {}),
        });
      }
      if (method !== 'prefetch' && isPrivatePath(path))
        persistActivePublicLocale();
      if (method === 'prefetch') return router.prefetch(href);
      return router[method](href, options);
    }
    return {
      ...router,
      push: (href: string, options?: { scroll?: boolean }) =>
        navigate('push', href, options),
      replace: (href: string, options?: { scroll?: boolean }) =>
        navigate('replace', href, options),
      prefetch: (href: string) => navigate('prefetch', href),
    };
  }, [router, publicRouter]);
}
