require("./load-typescript.cjs");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const axios = require("axios");
const { apiClient } = require("../src/shared/api/axios-instance.ts");
const { useAuthStore } = require("../src/shared/stores/auth-store.ts");

const banned = {
  code: "ACCOUNT_BANNED",
  message: "Your account has been suspended.",
};
const failure = (config, status, data) =>
  new axios.AxiosError("Request failed", "ERR_BAD_REQUEST", config, undefined, {
    status,
    statusText: String(status),
    data,
    headers: {},
    config,
  });

function setup(t) {
  const apiAdapter = apiClient.defaults.adapter;
  const baseAdapter = axios.defaults.adapter;
  const oldWindow = global.window;
  global.window = { location: { pathname: "/dashboard/messages", href: "" } };
  useAuthStore
    .getState()
    .setAuth(
      { id: "test-user", userType: "CANDIDATE" },
      null,
      null,
      "expired-access",
    );
  t.after(() => {
    apiClient.defaults.adapter = apiAdapter;
    axios.defaults.adapter = baseAdapter;
    useAuthStore.getState().clearAuth();
    global.window = oldWindow;
  });
}

test("BFF forwards a banned refresh as 403 with no replacement cookies or retry", async (t) => {
  const Module = require("node:module");
  const originalLoad = Module._load;
  const originalFetch = global.fetch;
  let post;
  try {
    Module._load = function (specifier, ...args) {
      if (specifier === "next/headers")
        return {
          cookies: async () => ({ get: () => ({ value: "old-refresh" }) }),
        };
      if (specifier === "server-only") return {};
      return originalLoad.call(this, specifier, ...args);
    };
    post = require("../src/app/api/auth/refresh/route.ts").POST;
  } finally {
    Module._load = originalLoad;
  }
  t.after(() => {
    global.fetch = originalFetch;
  });
  let requests = 0;
  global.fetch = async () => {
    requests++;
    return Response.json(banned, { status: 403 });
  };
  const response = await post(
    new Request("http://localhost/api/auth/refresh", { method: "POST" }),
  );
  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), banned);
  assert.equal(response.headers.get("set-cookie"), null);
  assert.equal(requests, 1);
});

test("403 banned responses never trigger refresh, including login and refresh endpoints", async (t) => {
  setup(t);
  let refreshes = 0,
    requests = 0;
  axios.defaults.adapter = async (config) => {
    refreshes++;
    throw failure(config, 403, banned);
  };
  apiClient.defaults.adapter = async (config) => {
    requests++;
    throw failure(config, 403, banned);
  };
  for (const url of [
    "/api/v1/messages/conversations",
    "/api/v1/auth/login",
    "/api/v1/auth/refresh",
  ]) {
    await assert.rejects(
      apiClient.get(url),
      (error) =>
        error.response.status === 403 &&
        error.response.data.code === "ACCOUNT_BANNED",
    );
  }
  assert.equal(requests, 3);
  assert.equal(refreshes, 0);
});

test("expired access followed by banned refresh rejects the queue once without replaying requests", async (t) => {
  setup(t);
  let refreshes = 0,
    requests = 0,
    rejectRefresh;
  const queuedRefresh = new Promise((_, reject) => {
    rejectRefresh = reject;
  });
  apiClient.defaults.adapter = async (config) => {
    requests++;
    throw failure(config, 401, { message: "Expired access token" });
  };
  axios.defaults.adapter = async (config) => {
    refreshes++;
    assert.equal(config.url, "/api/auth/refresh");
    await queuedRefresh;
  };
  const resultsPromise = Promise.allSettled([
    apiClient.get("/api/v1/messages/conversations"),
    apiClient.get("/api/v1/messages/has-unread"),
  ]);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(requests, 2);
  assert.equal(refreshes, 1);
  rejectRefresh(failure({ url: "/api/auth/refresh" }, 403, banned));
  const results = await resultsPromise;
  for (const result of results) {
    assert.equal(result.status, "rejected");
    assert.equal(result.reason.response.status, 403);
    assert.equal(result.reason.response.data.code, "ACCOUNT_BANNED");
  }
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(refreshes, 1);
  assert.equal(requests, 2);
  assert.equal(useAuthStore.getState().isAuthenticated, false);
  assert.equal(global.window.location.href, "/auth");
});

test("a successful refresh permits only one replay even if the retried request is still 401", async (t) => {
  setup(t);
  let refreshes = 0,
    requests = 0;
  apiClient.defaults.adapter = async (config) => {
    requests++;
    throw failure(config, 401, { message: "Unauthorized" });
  };
  axios.defaults.adapter = async (config) => {
    refreshes++;
    return {
      status: 200,
      statusText: "OK",
      headers: {},
      config,
      data: { accessToken: "new-access" },
    };
  };
  await assert.rejects(
    apiClient.get("/api/v1/messages/conversations"),
    (error) => error.response.status === 401,
  );
  assert.equal(refreshes, 1);
  assert.equal(requests, 2);
});
