require("./load-typescript.cjs");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { QueryClient, QueryObserver } = require("@tanstack/react-query");
const {
  mergeMessages,
  messageScope,
  sameMessageScope,
  messagingFreshness,
} = require("../src/features/messages/query-state.ts");
const { useAuthStore } = require("../src/shared/stores/auth-store.ts");
const { localReturnPath } = require("../src/shared/utils/local-return-path.ts");
const schemas = require("../src/shared/api/generated/zod/messages/messages.ts");

const user = {
  id: "019b18e3-0000-7000-8000-000000000001",
  userType: "CANDIDATE",
};
function message(id, createdAt) {
  return {
    id,
    createdAt,
    conversationId: user.id,
    senderId: user.id,
    body: "text",
    sender: {
      id: user.id,
      firstName: "Ada",
      lastName: "Lovelace",
      avatarURL: null,
      userType: "CANDIDATE",
    },
  };
}

test("generated response validation and ordering retain microseconds and legacy UUID ties", () => {
  const earlier = message(
    "019b18e3-0000-7000-8000-000000000004",
    "2026-12-13T10:20:30.123456Z",
  );
  const later = message(
    "019b18e3-0000-7000-8000-000000000003",
    "2026-12-13T10:20:30.123457Z",
  );
  const tie = { ...earlier, id: "019b18e3-0000-7000-8000-000000000005" };
  const response = schemas.FindMessagesResponse.parse(
    JSON.parse(
      JSON.stringify({
        message: "Success",
        data: { data: [later, tie, earlier], hasNext: false, nextCursor: null },
      }),
    ),
  );
  assert.equal(response.data.data[0].createdAt, later.createdAt);
  assert.deepEqual(
    mergeMessages([...response.data.data, earlier]).map((row) => row.id),
    [earlier.id, tie.id, later.id],
  );
  assert.equal(
    schemas.FindMessagesResponse.safeParse({
      message: "Success",
      data: {
        data: [{ ...earlier, createdAt: "2026-12-13T10:20:30.123Z" }],
        hasNext: false,
        nextCursor: null,
      },
    }).success,
    false,
  );
});

test(
  "actual PostgreSQL HTTP response satisfies the generated schema without losing precision",
  {
    skip: !fs.existsSync(
      path.resolve(__dirname, "../../.tmp/messaging-history-response.json"),
    ),
  },
  () => {
    const response = JSON.parse(
      fs.readFileSync(
        path.resolve(__dirname, "../../.tmp/messaging-history-response.json"),
        "utf8",
      ),
    );
    const parsed = schemas.FindMessagesResponse.parse(response);
    assert.equal(parsed.data.data[0].createdAt, "2026-01-01T00:00:00.123456Z");
  },
);

test("fresh remounts do not fetch; manual refresh and targeted invalidation do", async () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  const key = ["messages", "freshness"];
  let calls = 0;
  const options = {
    queryKey: key,
    queryFn: async () => ++calls,
    ...messagingFreshness,
  };
  await client.fetchQuery(options);
  const observer = new QueryObserver(client, options);
  const unsubscribe = observer.subscribe(() => {});
  await Promise.resolve();
  assert.equal(calls, 1);
  assert.equal(observer.shouldFetchOnWindowFocus(), false);
  await client.invalidateQueries({ queryKey: key });
  assert.equal(calls, 2);
  await observer.refetch();
  assert.equal(calls, 3);
  client.setQueryData(key, 3, { updatedAt: Date.now() - 15001 });
  assert.equal(observer.shouldFetchOnWindowFocus(), true);
  assert.equal(calls, 3, "becoming stale does not poll");
  unsubscribe();
  client.clear();
});

test("session and company changes produce isolated keys and reject late callbacks", () => {
  useAuthStore.getState().setAuth(user, "company-a", "STAFF", "token");
  const original = messageScope(useAuthStore.getState());
  assert.equal(sameMessageScope(original), true);
  const payload = Buffer.from(
    JSON.stringify({ companyId: "company-b", role: "ADMIN" }),
  ).toString("base64url");
  useAuthStore.getState().setAccessToken("header." + payload + ".signature");
  assert.equal(useAuthStore.getState().organizationId, "company-b");
  assert.equal(useAuthStore.getState().companyRole, "ADMIN");
  assert.equal(sameMessageScope(original), false);
  const second = messageScope(useAuthStore.getState());
  useAuthStore.getState().clearAuth();
  useAuthStore.getState().setAuth(user, "company-b", "ADMIN", "token");
  assert.notDeepEqual(messageScope(useAuthStore.getState()), second);
  useAuthStore.getState().clearAuth();
});

test("login return paths retain queries while rejecting external redirects", () => {
  assert.equal(
    localReturnPath("/dashboard/messages?recipientId=abc#last"),
    "/dashboard/messages?recipientId=abc#last",
  );
  assert.equal(
    localReturnPath("/ar/company/id?message=1"),
    "/ar/company/id?message=1",
  );
  for (const value of [
    "//evil.example/path",
    "/\\evil.example",
    "https://evil.example",
    "javascript:alert(1)",
    "/\u0000bad",
  ])
    assert.equal(localReturnPath(value), null);
});

test("company and session keys isolate retained caches and reject late callbacks", async () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  useAuthStore.getState().setAuth(user, "company-a", "STAFF", "token");
  const scope = messageScope(useAuthStore.getState());
  client.setQueryData([...scope, "history", "thread"], { private: true });
  client.setQueryData(["public", "jobs"], { public: true });
  let release;
  const pending = client.fetchQuery({
    queryKey: [...scope, "conversation", "thread"],
    queryFn: () => {
      return new Promise((resolve) => {
        release = resolve;
      });
    },
  });
  let lateCallbackApplied = false;
  const callback = pending.then(() => {
    if (sameMessageScope(scope)) lateCallbackApplied = true;
  });
  useAuthStore.getState().setOrganizationId("company-b");
  const companyScope = messageScope(useAuthStore.getState());
  assert.equal(
    client.getQueryData([...companyScope, "history", "thread"]),
    undefined,
  );
  assert.deepEqual(client.getQueryData([...scope, "history", "thread"]), {
    private: true,
  });
  release({ private: true });
  await callback;
  assert.equal(lateCallbackApplied, false);
  assert.equal(
    client.getQueryData([...companyScope, "conversation", "thread"]),
    undefined,
  );
  useAuthStore.getState().clearAuth();
  client.clear(); // The existing logout lifecycle owns cache cleanup.
  useAuthStore.getState().setAuth(user, "company-a", "STAFF", "new-token");
  assert.equal(sameMessageScope(scope), false);
  assert.equal(
    client.getQueryData([
      ...messageScope(useAuthStore.getState()),
      "history",
      "thread",
    ]),
    undefined,
  );
  useAuthStore
    .getState()
    .setAuth({ ...user, id: "another-user" }, "company-a", "STAFF", "token");
  assert.equal(sameMessageScope(scope), false);
  assert.equal(client.getQueryCache().getAll().length, 0);
  client.clear();
  useAuthStore.getState().clearAuth();
});

test("banned-account errors use localized messages for BFF and Axios shapes", () => {
  const { getApiError } = require("../src/shared/utils/error.ts");
  assert.equal(
    getApiError({ code: "ACCOUNT_BANNED", message: "server text" }),
    "Your account has been suspended.",
  );
  const previous = global.window;
  global.window = { location: { pathname: "/ar/auth" } };
  try {
    const expected = require("../src/shared/i18n/locales/ar/common.json").common
      .accountBanned;
    assert.equal(
      getApiError({ response: { data: { code: "ACCOUNT_BANNED" } } }),
      expected,
    );
    assert.ok(!expected.includes("?"));
  } finally {
    global.window = previous;
  }
});
