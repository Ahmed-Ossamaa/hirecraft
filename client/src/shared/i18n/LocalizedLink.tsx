'use client';
import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import { useLocale } from 'next-intl';
import { PublicLink } from './navigation';
import { isPublicPath, pathLocale, isPrivatePath } from './routing';
import { persistActivePublicLocale } from './preference';

export default function LocalizedLink({
  href,
  onClick,
  ...props
}: ComponentProps<typeof NextLink>) {
  const path =
    typeof href === 'string' ? href.split(/[?#]/)[0] : (href.pathname ?? '');
  const prefix = pathLocale(path);
  const bare = prefix ? path.slice(3) || '/' : path;
  const locale = useLocale();
  const click: ComponentProps<typeof NextLink>['onClick'] = (event) => {
    onClick?.(event);
    if (!event.defaultPrevented && isPrivatePath(path))
      persistActivePublicLocale();
  };
  if (isPublicPath(bare)) {
    const target =
      typeof href === 'string'
        ? prefix
          ? href.slice(3) || '/'
          : href
        : { ...href, pathname: bare };
    return (
      <PublicLink
        {...props}
        href={target}
        locale={prefix ?? locale}
        onClick={click}
      />
    );
  }
  return <NextLink {...props} href={href} onClick={click} />;
}
