export const RATE_LIMIT_POLICIES = {
  global: { limit: 120, windowMs: 60_000 },

  login: {
    ip: { limit: 300, windowMs: 15 * 60_000 },
    failedAccount: { limit: 5, windowMs: 15 * 60_000 },
  },

  signup: { ip: { limit: 30, windowMs: 60 * 60_000 } },

  passwordReset: {
    ip: { limit: 30, windowMs: 60 * 60_000 },
    account: { limit: 3, windowMs: 60 * 60_000 },
  },

  verificationResend: {
    ip: { limit: 30, windowMs: 60 * 60_000 },
    account: { limit: 3, windowMs: 60 * 60_000 },
  },

  authTokenAction: { ip: { limit: 10, windowMs: 60_000 } },

  refresh: {
    ip: { limit: 60, windowMs: 60_000 },
    user: { limit: 30, windowMs: 60_000 },
  },
} as const;
