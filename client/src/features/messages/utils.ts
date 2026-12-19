import type { MessageTarget } from "./api/messages";

export function messageRoute(target: MessageTarget): string {
  const query = new URLSearchParams(target as Record<string, string>);
  return `/dashboard/messages?${query.toString()}`;
}

export function authRouteForMessage(target: MessageTarget): string {
  return `/auth?redirect=${encodeURIComponent(messageRoute(target))}`;
}
