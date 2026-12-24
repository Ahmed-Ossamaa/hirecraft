"use client";

import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { getConversationMessages, type Message } from "../api/messages";
import {
  mergeMessages,
  messagingFreshness,
  sameMessageScope,
  type MessageScope,
} from "../query-state";

type HistoryPage = Awaited<ReturnType<typeof getConversationMessages>>;
export type HistoryData = InfiniteData<HistoryPage, string | undefined>;

export function useMessageHistory(
  scope: MessageScope,
  conversationId: string | null,
) {
  const client = useQueryClient();
  const historyKey = [...scope, "history", conversationId] as const;
  const tailKey = [...scope, "tail", conversationId] as const;
  const history = useInfiniteQuery({
    queryKey: historyKey,
    queryFn: async ({ pageParam, signal }) => {
      const page = await getConversationMessages(
        conversationId!,
        pageParam,
        "older",
        signal,
      );
      if (!pageParam && !signal.aborted && sameMessageScope(scope)) {
        // The initial latest page is already a successful foreground sync.
        client.setQueryData(tailKey, { checkedAt: Date.now() });
      }
      return page;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) =>
      last.data?.hasNext ? (last.data.nextCursor ?? undefined) : undefined,
    enabled: !!conversationId && !!scope[2],
    staleTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const tail = useQuery({
    queryKey: tailKey,
    ...messagingFreshness,
    enabled: !!conversationId && !!history.data,
    retry: false,
    queryFn: async ({ signal }) => {
      const snapshot = client.getQueryData<HistoryData>(historyKey);
      const loaded = mergeMessages(
        snapshot?.pages.flatMap((page) => page.data?.data ?? []) ?? [],
      );
      let cursor = loaded.at(-1)?.id;
      const incoming: Message[] = [];
      do {
        const page = await getConversationMessages(
          conversationId!,
          cursor,
          cursor ? "newer" : "older",
          signal,
        );
        incoming.push(...(page.data?.data ?? []));
        if (!page.data?.hasNext || !cursor) break;
        cursor = page.data.nextCursor ?? undefined;
      } while (cursor);
      if (!signal.aborted && sameMessageScope(scope)) {
        client.setQueryData<HistoryData>(historyKey, (current) => {
          if (!current?.pages[0]?.data) return current;
          const [first, ...older] = current.pages;
          return {
            ...current,
            pages: [
              {
                ...first,
                data: {
                  ...first.data,
                  data: mergeMessages([...first.data.data, ...incoming]),
                },
              },
              ...older,
            ],
          };
        });
      }
      return { checkedAt: Date.now() };
    },
  });

  return {
    history,
    tail,
    messages: mergeMessages(
      history.data?.pages.flatMap((page) => page.data?.data ?? []) ?? [],
    ),
    refresh: () => (history.data ? tail.refetch() : history.refetch()),
  };
}
