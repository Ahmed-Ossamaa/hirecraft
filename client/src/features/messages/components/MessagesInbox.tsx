"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDebounce } from "use-debounce";
import { MdMailOutline, MdRefresh, MdSend, MdSearch } from "react-icons/md";
import { useTranslations, useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useAuthStore } from "@/shared/stores/auth-store";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { Textarea } from "@/shared/components/ui/Textarea";
import { getApiError } from "@/shared/utils/error";
import {
  getMessageConversation,
  getMessageConversations,
  markConversationRead,
  replyToConversation,
  resolveMessageConversation,
  startCompanyMessage,
  startDirectMessage,
  type Message,
  type MessageConversation,
  type MessageParticipant,
  type MessageTarget,
} from "../api/messages";
import {
  messagingFreshness,
  sameMessageScope,
  useMessageScope,
  type MessageScope,
} from "../query-state";
import { useMessageHistory } from "../hooks/useMessageHistory";

const name = (person?: MessageParticipant | null) =>
  person ? `${person.firstName} ${person.lastName}`.trim() : "";

interface Submission {
  conversationId: string | null;
  target: MessageTarget | null;
  body: string;
  lastSeenMessageId?: string;
  viewRevision: number;
  draftRevision: number;
}

export function MessagesInbox() {
  const scope = useMessageScope();
  return <MessagesInboxContent key={JSON.stringify(scope)} scope={scope} />;
}

function MessagesInboxContent({ scope }: { scope: MessageScope }) {
  const t = useTranslations();
  const messagesT = useTranslations("dashboard.messages");
  const locale = useLocale();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const user = useAuthStore((state) => state.user);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 250);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [target, setTarget] = useState<MessageTarget | null>(null);
  const [draft, setDraft] = useState("");
  const [sendError, setSendError] = useState<string | null>(null);
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [readError, setReadError] = useState<string | null>(null);
  const [resolving, setResolving] = useState(false);
  const [displayedBoundary, setDisplayedBoundary] = useState<string | null>(
    null,
  );
  const [ackRetry, setAckRetry] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const resolverRef = useRef<AbortController | null>(null);
  const viewRevision = useRef(0);
  const draftRevision = useRef(0);
  const submitting = useRef(false);
  const atBottom = useRef(true);
  const scrolledThread = useRef<string | null>(null);
  const attemptedRead = useRef<string | null>(null);
  const selectionRef = useRef(selectedId);
  useLayoutEffect(() => {
    selectionRef.current = selectedId;
  }, [selectedId]);
  const conversationKey = useMemo(() => [...scope, "conversations"], [scope]);
  const unreadKey = useMemo(() => [...scope, "has-unread"], [scope]);

  const recipientId = searchParams.get("recipientId");
  const companyId = searchParams.get("companyId");
  const candidateId = searchParams.get("candidateId");
  const contextualTarget = useMemo<MessageTarget | null>(
    () =>
      recipientId
        ? { recipientId }
        : companyId && candidateId
          ? { companyId, candidateId }
          : null,
    [recipientId, companyId, candidateId],
  );
  const [previousTarget, setPreviousTarget] = useState<
    MessageTarget | null | undefined
  >(undefined);

  if (previousTarget !== contextualTarget) {
    setPreviousTarget(contextualTarget);
    setResolving(Boolean(contextualTarget));
    if (contextualTarget) {
      setResolveError(null);
      setSelectedId(null);
      setTarget(null);
      setDisplayedBoundary(null);
    }
  }

  const conversationsQuery = useQuery({
    queryKey: [...conversationKey, page, debouncedSearch],
    queryFn: ({ signal }) =>
      getMessageConversations(page, debouncedSearch, signal),
    ...messagingFreshness,
    enabled: !!user,
  });
  const conversations = conversationsQuery.data?.data.data ?? [];
  const listItem = conversations.find(
    (conversation) => conversation.id === selectedId,
  );
  const detailQuery = useQuery({
    queryKey: [...scope, "conversation", selectedId],
    queryFn: ({ signal }) => getMessageConversation(selectedId!, signal),
    enabled: !!selectedId,
    initialData: listItem
      ? { message: "Success", data: { ...listItem } }
      : undefined,
    initialDataUpdatedAt: listItem
      ? conversationsQuery.dataUpdatedAt
      : undefined,
    ...messagingFreshness,
  });
  const active =
    listItem && conversationsQuery.dataUpdatedAt > detailQuery.dataUpdatedAt
      ? listItem
      : (detailQuery.data?.data ?? listItem ?? null);
  const companyView = active?.kind === "COMPANY";
  const other = active
    ? companyView && user?.userType === "CANDIDATE"
      ? active.company
      : companyView
        ? active.candidate
        : active.participants.find((person) => person.id !== user?.id)
    : null;
  const otherName =
    other && "firstName" in other
      ? name(other)
      : other && "name" in other
        ? other.name
        : "";
  const startTargetName =
    target && "recipientId" in target
      ? messagesT("adminDirect")
      : messagesT("companyInbox");

  useEffect(() => {
    if (!contextualTarget) return;
    const controller = new AbortController();
    resolverRef.current?.abort();
    resolverRef.current = controller;
    const revision = ++viewRevision.current;
    resolveMessageConversation(contextualTarget, controller.signal)
      .then((response) => {
        if (
          controller.signal.aborted ||
          revision !== viewRevision.current ||
          !sameMessageScope(scope)
        )
          return;
        const id = response.data.conversationId;
        setSelectedId(id);
        setTarget(id ? null : contextualTarget);
      })
      .catch((error) => {
        if (
          !controller.signal.aborted &&
          revision === viewRevision.current &&
          sameMessageScope(scope)
        )
          setResolveError(getApiError(error, messagesT("loadFailed")));
      })
      .finally(() => {
        if (!controller.signal.aborted && revision === viewRevision.current)
          setResolving(false);
      });
    return () => controller.abort();
  }, [contextualTarget, scope, messagesT]);

  const {
    history: messagesQuery,
    tail,
    messages,
    refresh: refreshHistory,
  } = useMessageHistory(scope, selectedId);
  const latestId = messages.at(-1)?.id;
  const recordDisplayed = useCallback(() => {
    const container = listRef.current;
    if (!container || !selectedId) return;
    atBottom.current =
      container.scrollHeight - container.clientHeight - container.scrollTop <
      40;
    if (
      atBottom.current &&
      document.visibilityState === "visible" &&
      messagesQuery.isSuccess &&
      !tail.isFetching &&
      !tail.isError &&
      latestId &&
      container.getBoundingClientRect().height > 0
    ) {
      setDisplayedBoundary(latestId);
    }
  }, [
    selectedId,
    latestId,
    messagesQuery.isSuccess,
    tail.isFetching,
    tail.isError,
  ]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const container = listRef.current;
      if (!container || !selectedId) return;
      if (scrolledThread.current !== selectedId || atBottom.current) {
        container.scrollTop = container.scrollHeight;
        scrolledThread.current = selectedId;
      }
      recordDisplayed();
    });
    return () => cancelAnimationFrame(frame);
  }, [selectedId, active?.id, latestId, recordDisplayed]);

  useEffect(() => {
    document.addEventListener("visibilitychange", recordDisplayed);
    return () =>
      document.removeEventListener("visibilitychange", recordDisplayed);
  }, [recordDisplayed]);

  const invalidate = useCallback(
    (id: string) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: conversationKey }),
        queryClient.invalidateQueries({ queryKey: unreadKey }),
        queryClient.invalidateQueries({
          queryKey: [...scope, "conversation", id],
          exact: true,
        }),
      ]),
    [queryClient, conversationKey, unreadKey, scope],
  );

  const markRead = useMutation({
    mutationFn: ({ id, boundary }: { id: string; boundary: string }) =>
      markConversationRead(id, boundary),
    retry: false,
    onSuccess: (_, variables) => {
      if (!sameMessageScope(scope)) return;
      if (selectionRef.current === variables.id) setReadError(null);
      void invalidate(variables.id);
    },
    onError: (error, variables) => {
      if (sameMessageScope(scope) && selectionRef.current === variables.id)
        setReadError(getApiError(error, messagesT("readFailed")));
    },
  });
  const markReadMutate = markRead.mutate;
  useEffect(() => {
    if (
      !selectedId ||
      !displayedBoundary ||
      document.visibilityState !== "visible" ||
      tail.isFetching ||
      tail.isError
    )
      return;
    const key = selectedId + ":" + displayedBoundary;
    if (attemptedRead.current === key) return;
    attemptedRead.current = key;
    markReadMutate({ id: selectedId, boundary: displayedBoundary });
  }, [
    selectedId,
    displayedBoundary,
    tail.isFetching,
    tail.isError,
    ackRetry,
    markReadMutate,
  ]);

  const send = useMutation({
    mutationFn: async (submission: Submission) => {
      if (submission.conversationId) {
        const response = await replyToConversation(
          submission.conversationId,
          submission.body,
          submission.lastSeenMessageId,
        );
        return {
          conversationId: submission.conversationId,
          message: response.data,
        };
      }
      if (!submission.target)
        throw new Error(messagesT("contextualComposeHint"));
      const response =
        "recipientId" in submission.target
          ? await startDirectMessage(
              submission.target.recipientId,
              submission.body,
            )
          : await startCompanyMessage(
              submission.target.companyId,
              submission.target.candidateId,
              submission.body,
            );
      return response.data;
    },
    retry: false,
    onSuccess: async (result, submission) => {
      if (!sameMessageScope(scope)) return;
      if (submission.viewRevision === viewRevision.current) {
        if (submission.draftRevision === draftRevision.current) setDraft("");
        setSendError(null);
        setSelectedId(result.conversationId);
        setTarget(null);
      }
      await Promise.all([
        invalidate(result.conversationId),
        queryClient.invalidateQueries({
          queryKey: [...scope, "tail", result.conversationId],
          exact: true,
          refetchType: "all",
        }),
      ]);
    },
    onError: (error, submission) => {
      if (
        sameMessageScope(scope) &&
        submission.viewRevision === viewRevision.current
      )
        setSendError(getApiError(error, messagesT("sendFailed")));
    },
    onSettled: () => {
      submitting.current = false;
    },
  });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      submitting.current ||
      resolving ||
      !draft.trim() ||
      (!selectedId && !target)
    )
      return;
    submitting.current = true;
    send.mutate({
      conversationId: selectedId,
      target,
      body: draft.trim(),
      lastSeenMessageId: displayedBoundary ?? undefined,
      viewRevision: viewRevision.current,
      draftRevision: draftRevision.current,
    });
  };
  const choose = (conversation: MessageConversation) => {
    resolverRef.current?.abort();
    ++viewRevision.current;
    ++draftRevision.current;
    const key = [...scope, "conversation", conversation.id];
    if (
      (queryClient.getQueryState(key)?.dataUpdatedAt ?? 0) <=
      conversationsQuery.dataUpdatedAt
    ) {
      queryClient.setQueryData(
        key,
        { message: "Success", data: { ...conversation } },
        { updatedAt: conversationsQuery.dataUpdatedAt },
      );
    }
    setSelectedId(conversation.id);
    setTarget(null);
    setDraft("");
    setSendError(null);
    setResolveError(null);
    setReadError(null);
    setResolving(false);
    setDisplayedBoundary(null);
    atBottom.current = true;
  };
  const refresh = () => {
    attemptedRead.current = null;
    void refreshHistory().then(() => setAckRetry((value) => value + 1));
    if (selectedId) void invalidate(selectedId);
  };
  const loadOlder = async () => {
    const container = listRef.current;
    const height = container?.scrollHeight ?? 0;
    const top = container?.scrollTop ?? 0;
    await messagesQuery.fetchNextPage();
    requestAnimationFrame(() => {
      if (container && container === listRef.current)
        container.scrollTop = top + container.scrollHeight - height;
    });
  };
  const isCompanyThread = active?.kind === "COMPANY";

  return (
    <div
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="mx-auto flex w-full max-w-7xl flex-col gap-5 py-2"
    >
      <header>
        <h1 className="text-2xl font-headline font-semibold text-foreground">
          {t("dashboard.messages.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("dashboard.messages.description")}
        </p>
      </header>
      {resolveError && (
        <p role="alert" className="text-sm text-red-500">
          {resolveError}
        </p>
      )}
      {resolving && (
        <p role="status" className="text-sm text-muted-foreground">
          {messagesT("loading")}
        </p>
      )}
      <section className="grid h-[calc(100dvh-12rem)] min-h-[28rem] max-h-[52rem] overflow-hidden rounded-2xl border border-border bg-card shadow-sm lg:grid-cols-[20rem_minmax(0,1fr)]">
        <aside className="flex min-h-0 flex-col border-b border-border lg:border-b-0 lg:border-e">
          <div className="border-b border-border px-4 py-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-foreground">
                {t("dashboard.messages.conversations")}
              </h2>
              <Button
                variant="ghost"
                size="icon"
                title={t("dashboard.messages.refresh")}
                aria-label={t("dashboard.messages.refresh")}
                onClick={() => conversationsQuery.refetch()}
              >
                <MdRefresh />
              </Button>
            </div>
            <div className="relative mt-3">
              <MdSearch className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder={t("dashboard.messages.searchConversations")}
                className="ps-9"
              />
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {conversationsQuery.isLoading ? (
              <div className="space-y-3 p-4">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-14 animate-pulse rounded-lg bg-card-hover"
                  />
                ))}
              </div>
            ) : conversationsQuery.isError ? (
              <div className="p-4 text-center">
                <p className="text-sm text-red-500">
                  {t("dashboard.messages.loadFailed")}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => conversationsQuery.refetch()}
                >
                  {t("dashboard.messages.retry")}
                </Button>
              </div>
            ) : conversations.length ? (
              conversations.map((conversation) => {
                const counterpart =
                  conversation.kind === "COMPANY"
                    ? user?.userType === "CANDIDATE"
                      ? conversation.company
                      : conversation.candidate
                    : conversation.participants.find(
                        (person) => person.id !== user?.id,
                      );
                const counterpartName =
                  counterpart && "name" in counterpart
                    ? counterpart.name
                    : name(counterpart as MessageParticipant | null);
                return (
                  <button
                    type="button"
                    key={conversation.id}
                    onClick={() => choose(conversation)}
                    className={`flex w-full items-center gap-3 border-b border-border/60 px-4 py-3 text-start hover:bg-card-hover ${selectedId === conversation.id ? "bg-primary/5" : ""}`}
                  >
                    <Avatar
                      participant={counterpart as MessageParticipant | null}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold">
                          {counterpartName}
                        </span>
                        {conversation.hasUnread && (
                          <span
                            aria-label={messagesT("unreadIndicator")}
                            className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-500"
                          />
                        )}
                      </span>
                      <span className="mt-1 block truncate text-xs text-muted-foreground">
                        {conversation.latestMessage?.body ?? ""}
                      </span>
                    </span>
                  </button>
                );
              })
            ) : (
              <div className="p-6 text-center">
                <p className="font-medium">
                  {t("dashboard.messages.emptyTitle")}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t("dashboard.messages.emptyDescription")}
                </p>
              </div>
            )}
          </div>
          {conversationsQuery.data &&
            conversationsQuery.data.data.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-border p-3 text-xs">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((x) => Math.max(1, x - 1))}
                >
                  ‹
                </Button>
                <span>
                  {page} / {conversationsQuery.data.data.totalPages}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={page >= conversationsQuery.data.data.totalPages}
                  onClick={() => setPage((x) => x + 1)}
                >
                  ›
                </Button>
              </div>
            )}
        </aside>
        <main className="flex min-h-0 flex-col overflow-hidden">
          {active || target ? (
            <>
              <div className="flex items-center gap-3 border-b border-border px-5 py-4">
                <Avatar
                  participant={
                    other as
                      | MessageParticipant
                      | { id: string; name: string; logoUrl: string | null }
                      | null
                  }
                />
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-semibold">
                    {otherName || startTargetName}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {isCompanyThread
                      ? t("dashboard.messages.sharedCompanyInbox")
                      : target
                        ? t("dashboard.messages.newContextualThread")
                        : ""}
                  </p>
                </div>
                {selectedId && (
                  <Button
                    variant="ghost"
                    size="icon"
                    title={t("dashboard.messages.refresh")}
                    aria-label={t("dashboard.messages.refresh")}
                    disabled={messagesQuery.isFetching || tail.isFetching}
                    onClick={refresh}
                  >
                    <MdRefresh />
                  </Button>
                )}
              </div>
              <div
                ref={listRef}
                onScroll={recordDisplayed}
                className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-6"
              >
                {messagesQuery.isLoading && (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    …
                  </p>
                )}
                {(messagesQuery.isError || tail.isError) && (
                  <p className="py-8 text-center text-sm text-red-500">
                    {t("dashboard.messages.loadFailed")}
                  </p>
                )}
                {messagesQuery.hasNextPage && (
                  <div className="text-center">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={messagesQuery.isFetchingNextPage}
                      onClick={() => void loadOlder()}
                    >
                      {t("dashboard.messages.loadOlder")}
                    </Button>
                  </div>
                )}
                {!messages.length && !messagesQuery.isLoading && (
                  <div className="flex h-full min-h-48 items-center justify-center text-center text-sm text-muted-foreground">
                    {selectedId
                      ? t("dashboard.messages.emptyThread")
                      : t("dashboard.messages.contextualComposeHint")}
                  </div>
                )}
                {messages.map((message: Message) => {
                  const mine = message.senderId === user?.id;
                  return (
                    <div
                      key={message.id}
                      className={`flex ${mine ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 sm:max-w-[70%] ${mine ? "bg-primary text-background" : "bg-card-hover text-foreground"}`}
                      >
                        {isCompanyThread && (
                          <p className="mb-1 text-[10px] font-semibold opacity-75">
                            {name(message.sender)}
                          </p>
                        )}
                        <p
                          dir="auto"
                          className="whitespace-pre-wrap break-words text-sm"
                        >
                          {message.body}
                        </p>
                        <time
                          className={`mt-1 block text-[10px] ${mine ? "text-background/70" : "text-muted-foreground"}`}
                        >
                          {new Intl.DateTimeFormat(locale, {
                            dateStyle: "short",
                            timeStyle: "short",
                          }).format(new Date(message.createdAt))}
                        </time>
                      </div>
                    </div>
                  );
                })}
              </div>
              <form
                onSubmit={submit}
                className="shrink-0 border-t border-border p-4 sm:p-5"
              >
                {(sendError || readError) && (
                  <p role="alert" className="mb-2 text-sm text-red-500">
                    {sendError || readError}
                  </p>
                )}
                <div className="flex items-end gap-3">
                  <Textarea
                    value={draft}
                    onChange={(event) => {
                      ++draftRevision.current;
                      setDraft(event.target.value);
                    }}
                    placeholder={t("dashboard.messages.messagePlaceholder")}
                    maxLength={5000}
                    rows={2}
                    className="min-h-12 resize-none"
                    aria-label={t("dashboard.messages.messagePlaceholder")}
                  />
                  <Button
                    type="submit"
                    disabled={!draft.trim() || send.isPending || resolving}
                    leftIcon={<MdSend />}
                  >
                    {send.isPending
                      ? t("dashboard.messages.sending")
                      : t("dashboard.messages.send")}
                  </Button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-muted-foreground">
              <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <MdMailOutline className="text-3xl" />
              </span>
              <h2 className="font-semibold text-foreground">
                {t("dashboard.messages.selectConversation")}
              </h2>
              <p className="mt-1 max-w-sm text-sm">
                {t("dashboard.messages.selectConversationDescription")}
              </p>
              <Button
                className="mt-3"
                variant="ghost"
                size="icon"
                aria-label={t("dashboard.messages.refresh")}
                onClick={() => conversationsQuery.refetch()}
              >
                <MdRefresh />
              </Button>
            </div>
          )}
        </main>
      </section>
    </div>
  );
}

function Avatar({
  participant,
}: {
  participant:
    | MessageParticipant
    | { id: string; name: string; logoUrl: string | null }
    | null;
}) {
  const display = participant as
    (MessageParticipant & { name?: string; logoUrl?: string | null }) | null;
  const image = display?.avatarURL ?? display?.logoUrl;
  const initials = display
    ? (display.firstName || display.name || "•").slice(0, 1) +
      (display.lastName?.slice(0, 1) ?? "")
    : "•";
  return image ? (
    <Image
      src={image}
      alt=""
      width={40}
      height={40}
      unoptimized
      className="h-10 w-10 shrink-0 rounded-full object-cover"
    />
  ) : (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
      {initials}
    </span>
  );
}
