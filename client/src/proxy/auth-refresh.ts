import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isTokenExpired } from "./jwt-utils";
import {
  updateCookieHeader,
  redirectToAuthAndClearCookies,
} from "./cookie-utils";
import {
  AUTH_COOKIES,
  AUTH_COOKIE_MAX_AGE,
  getAuthCookieOptions,
} from "@/shared/constants/auth";
import { signedRateLimitForwardingHeaders } from "@/shared/utils/rate-limit-forwarding";
import { LOCALE_COOKIE } from "@/shared/i18n/routing";
import en from "@/shared/i18n/locales/en/common.json";
import ar from "@/shared/i18n/locales/ar/common.json";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

/**
 * Attempts to silently refresh the access token if needed.
 * @returns a NextResponse if the request is successfully refreshed or needs to redirect to auth.
 * @returns null if the token is still valid and no refresh is needed.
 */
export async function handleSilentRefresh(
  request: NextRequest,
): Promise<NextResponse | null> {
  const accessToken = request.cookies.get(AUTH_COOKIES.ACCESS_TOKEN)?.value;

  // If access_token exists and is NOT expired, proceed without refreshing
  if (accessToken && !isTokenExpired(accessToken)) {
    return null;
  }

  // Access token is missing or expired -> attempt refresh using refresh_token
  const refreshToken = request.cookies.get(AUTH_COOKIES.REFRESH_TOKEN)?.value;

  if (!refreshToken) {
    return redirectToAuthAndClearCookies(request);
  }

  try {
    const backendUrl = new URL(
      `${API_URL.replace(/\/$/, "")}/api/v1/auth/refresh`,
    );
    const refreshRes = await fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `${AUTH_COOKIES.REFRESH_TOKEN}=${refreshToken}`,
        ...signedRateLimitForwardingHeaders(request, backendUrl),
      },
    });

    if (!refreshRes.ok) {
      if (refreshRes.status === 429) {
        const retryAfter = refreshRes.headers.get("retry-after");
        const isArabic = request.cookies.get(LOCALE_COOKIE)?.value === "ar";
        const locale = isArabic ? "ar" : "en";
        const message = isArabic
          ? ar.common.rateLimitExceeded
          : en.common.rateLimitExceeded;
        if (request.headers.get("RSC") === "1") {
          const statusUrl = new URL(`/${locale}/rate-limited`, request.url);
          statusUrl.searchParams.set(
            "returnTo",
            `${request.nextUrl.pathname}${request.nextUrl.search}`,
          );
          const response = NextResponse.redirect(statusUrl, 307);
          response.headers.set("Cache-Control", "private, no-store");
          if (retryAfter) response.headers.set("Retry-After", retryAfter);
          return response;
        }
        const html = `<!doctype html><html lang="${locale}" dir="${isArabic ? "rtl" : "ltr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${isArabic ? ar.common.rateLimitTitle : en.common.rateLimitTitle}</title></head><body><main><h1>${isArabic ? ar.common.rateLimitTitle : en.common.rateLimitTitle}</h1><p>${message}</p></main></body></html>`;
        return new NextResponse(
          html,
          {
            status: 429,
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "private, no-store",
              ...(retryAfter ? { "Retry-After": retryAfter } : {}),
            },
          },
        );
      }
      return redirectToAuthAndClearCookies(request);
    }

    const data = await refreshRes.json();
    const authData = data.data ? data.data : data;
    const newAccessToken = authData.accessToken;

    if (!newAccessToken) {
      console.error("[Proxy] Refresh response missing accessToken");
      return redirectToAuthAndClearCookies(request);
    }

    // Check if backend rotated the refresh token in Set-Cookie header
    let newRefreshToken = refreshToken;
    const setCookieHeader = refreshRes.headers.get("set-cookie");
    if (setCookieHeader) {
      const match = setCookieHeader.match(/refresh_token=([^;]+)/);
      if (match && match[1]) {
        newRefreshToken = match[1];
      }
    }

    // Prepare request headers
    const requestHeaders = new Headers(request.headers);
    let cookieHeaderString = request.headers.get("cookie") || "";
    cookieHeaderString = updateCookieHeader(
      cookieHeaderString,
      AUTH_COOKIES.ACCESS_TOKEN,
      newAccessToken,
    );
    if (newRefreshToken !== refreshToken) {
      cookieHeaderString = updateCookieHeader(
        cookieHeaderString,
        AUTH_COOKIES.REFRESH_TOKEN,
        newRefreshToken,
      );
    }
    cookieHeaderString = updateCookieHeader(
      cookieHeaderString,
      AUTH_COOKIES.HAS_SESSION,
      "true",
    );
    requestHeaders.set("cookie", cookieHeaderString);

    // Create response with updated request headers for current SSR render
    const response = NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });

    // Set cookies on response for client browser persistence
    response.cookies.set(
      AUTH_COOKIES.ACCESS_TOKEN,
      newAccessToken,
      getAuthCookieOptions(AUTH_COOKIE_MAX_AGE.ACCESS_TOKEN),
    );

    if (newRefreshToken !== refreshToken) {
      response.cookies.set(
        AUTH_COOKIES.REFRESH_TOKEN,
        newRefreshToken,
        getAuthCookieOptions(AUTH_COOKIE_MAX_AGE.REFRESH_TOKEN),
      );
    }

    response.cookies.set(
      AUTH_COOKIES.HAS_SESSION,
      "true",
      getAuthCookieOptions(AUTH_COOKIE_MAX_AGE.HAS_SESSION, false),
    );

    return response;
  } catch (error) {
    console.error(
      "[Proxy] Silent refresh failed",
      error instanceof Error ? error.name : "Unknown error",
    );
    return redirectToAuthAndClearCookies(request);
  }
}
