"use client";

import { useMemo } from "react";
import { useAuthStore } from "@/shared/stores/auth-store";
import type { Message } from "./api/messages";

type AuthSnapshot = Pick<
  ReturnType<typeof useAuthStore.getState>,
  "sessionRevision" | "user" | "organizationId"
>;
export const messageScope = (state: AuthSnapshot) =>
  [
    "messages",
    state.sessionRevision,
    state.user?.id ?? null,
    state.organizationId,
  ] as const;

export type MessageScope = ReturnType<typeof messageScope>;

export const sameMessageScope = (scope: MessageScope) =>
  JSON.stringify(scope) ===
  JSON.stringify(messageScope(useAuthStore.getState()));

/**	Shares the 15-second freshness and foreground/reconnect settings */
export const messagingFreshness = {
  staleTime: 15_000,
  refetchOnWindowFocus: true,
  refetchOnMount: true,
  refetchOnReconnect: true,
} as const;

export function useMessageScope() {
  const revision = useAuthStore((state) => state.sessionRevision);
  const userId = useAuthStore((state) => state.user?.id ?? null);
  const companyId = useAuthStore((state) => state.organizationId);
  const scope = useMemo(
    () => ["messages", revision, userId, companyId] as const,
    [revision, userId, companyId],
  );
  return scope;
}

export const compareMessages = (a: Message, b: Message) =>
  a.createdAt < b.createdAt
    ? -1
    : a.createdAt > b.createdAt
      ? 1
      : a.id < b.id
        ? -1
        : a.id > b.id
          ? 1
          : 0;

export function mergeMessages(messages: Message[]) {
  return [
    ...new Map(messages.map((message) => [message.id, message])).values(),
  ].sort(compareMessages);
}
