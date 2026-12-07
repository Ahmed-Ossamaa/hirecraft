import { Inject, Injectable, HttpException, HttpStatus } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import type { Request } from 'express';
import { createHmac } from 'node:crypto';
import { normalizeEmail } from '../utils/email-normalization.util';
import rateLimitConfig from '../../config/rate-limit.config';
import { RATE_LIMIT_POLICIES } from './rate-limit.policies';
import { resolveClientIp } from './client-ip.util';
import { RateLimitStorage } from './storage/rate-limit.storage';

export interface RateLimitBucket {
  key: string;
  limit: number;
  windowMs: number;
}

@Injectable()
export class RateLimitService {
  constructor(
    private readonly storage: RateLimitStorage,
    @Inject(rateLimitConfig.KEY)
    private readonly config: ConfigType<typeof rateLimitConfig>,
  ) {}

  clientIp(request: Request): string {
    return resolveClientIp(request, this.config.forwardingSecret);
  }

  /** Builds the shared per-client bucket for the global policy. */
  globalBucket(identity: string): RateLimitBucket {
    return { key: `global:${identity}`, ...RATE_LIMIT_POLICIES.global };
  }

  /** Increments a bucket and throws when its configured limit is exceeded. */
  async consume(bucket: RateLimitBucket): Promise<void> {
    const result = await this.storage.increment(
      bucket.key,
      bucket.limit,
      bucket.windowMs,
    );
    if (result.count > bucket.limit) throw this.rateLimited(result.ttlMs);
  }

  /** Applies all buckets before rejecting, so each policy records the request. */
  async consumeAll(buckets: RateLimitBucket[]): Promise<void> {
    // Account for every applicable policy, even if one of them is exceeded.
    const results = await Promise.all(
      buckets.map(async (bucket) => ({
        bucket,
        result: await this.storage.increment(
          bucket.key,
          bucket.limit,
          bucket.windowMs,
        ),
      })),
    );
    const exceeded = results.filter(
      ({ bucket, result }) => result.count > bucket.limit,
    );
    if (exceeded.length > 0) {
      const retryAfterMs = Math.max(
        ...exceeded.map(({ result }) => result.ttlMs),
      );
      throw this.rateLimited(retryAfterMs);
    }
  }

  /** Rejects login attempts while the account's failed-login window is locked. */
  async assertLoginAccountAllowed(email: string): Promise<void> {
    const result = await this.storage.readAccountCounter(
      this.accountKey('login-failures', email),
      RATE_LIMIT_POLICIES.login.failedAccount.windowMs,
    );
    if (result.count >= RATE_LIMIT_POLICIES.login.failedAccount.limit) {
      throw this.rateLimited(result.ttlMs);
    }
  }

  /** Records a failed login against a privacy-preserving account key. */
  async recordLoginFailure(email: string): Promise<void> {
    await this.storage.incrementAccount(
      this.accountKey('login-failures', email),
      RATE_LIMIT_POLICIES.login.failedAccount.limit,
      RATE_LIMIT_POLICIES.login.failedAccount.windowMs,
    );
  }

  /** Clears the failed-login counter after successful authentication. */
  async resetLoginFailures(email: string): Promise<void> {
    await this.storage.delete(this.accountKey('login-failures', email));
  }

  /** Applies the per-user limit to refresh-token requests. */
  async consumeRefreshUser(userId: string): Promise<void> {
    await this.consume({
      key: `endpoint:refresh:user:${userId}`,
      ...RATE_LIMIT_POLICIES.refresh.user,
    });
  }

  /** Creates an account-scoped bucket using a keyed hash of the email. */
  accountBucket(
    policy: string,
    email: string,
    limit: number,
    windowMs: number,
  ): RateLimitBucket {
    return { key: this.accountKey(policy, email), limit, windowMs };
  }

  private accountKey(policy: string, email: string): string {
    const normalized = normalizeEmail(email);
    const digest = createHmac('sha256', this.config.accountHashSecret)
      .update(normalized)
      .digest('hex');
    return `account:${policy}:${digest}`;
  }

  private rateLimited(ttlMs: number): HttpException {
    const retryAfterSeconds = Math.max(1, Math.ceil(ttlMs / 1000));
    const exception = new HttpException(
      {
        message: 'Rate limit exceeded. Try again later.',
        error: 'Too Many Requests',
        code: 'RATE_LIMIT_EXCEEDED',
      },
      HttpStatus.TOO_MANY_REQUESTS,
    );
    (
      exception as HttpException & { retryAfterSeconds: number }
    ).retryAfterSeconds = retryAfterSeconds;
    return exception;
  }
}
