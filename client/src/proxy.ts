import {
  isPublicPath,
  isPrivatePath,
  pathLocale,
  LOCALE_COOKIE,
} from './shared/i18n/routing';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { handleRouteGuards, isProtectedRoute } from './proxy/route-guards';
import { handleSilentRefresh } from './proxy/auth-refresh';

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const locale = pathLocale(pathname);
  const unprefixed = locale ? pathname.slice(3) || '/' : pathname;
  if (locale && isPrivatePath(unprefixed)) {
    const url = request.nextUrl.clone();
    url.pathname = unprefixed;
    return NextResponse.redirect(url);
  }
  if (!locale && isPublicPath(pathname)) {
    const url = request.nextUrl.clone();
    const preferred =
      request.cookies.get(LOCALE_COOKIE)?.value === 'ar' ? 'ar' : 'en';
    url.pathname = '/' + preferred + (pathname === '/' ? '' : pathname);
    const response = NextResponse.redirect(url, 307);
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  }
  if (locale) return NextResponse.next();
  // Basic Route Guards (ex: redirecting away from /auth if logged in)
  const guardResponse = handleRouteGuards(request);
  if (guardResponse) {
    return guardResponse;
  }

  // If it is a protected route, ensure token is fresh
  if (isProtectedRoute(request.nextUrl.pathname)) {
    const refreshResponse = await handleSilentRefresh(request);
    if (refreshResponse) {
      return refreshResponse; // Return the response with refreshed tokens or redirect
    }
  }

  //  Otherwise, proceed normally
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
