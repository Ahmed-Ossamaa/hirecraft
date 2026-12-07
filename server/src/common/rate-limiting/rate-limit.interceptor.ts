import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { Request, Response } from 'express';
import { RateLimitBucket, RateLimitService } from './rate-limit.service';
import { RATE_LIMIT_POLICIES } from './rate-limit.policies';

interface AuthenticatedRequest extends Request {
  user?: { id?: string };
}

@Injectable()
export class RateLimitInterceptor implements NestInterceptor {
  constructor(private readonly rateLimits: RateLimitService) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<unknown>> {
    if (context.getType() !== 'http') return next.handle();
    const http = context.switchToHttp();
    const request = http.getRequest<AuthenticatedRequest>();
    const response = http.getResponse<Response>();
    const path = request.path.replace(/\/$/, '');
    if (path.endsWith('/webhooks/payment')) return next.handle();
    const ip = this.rateLimits.clientIp(request);
    const userId = request.user?.id;
    const identity = userId ? `user:${userId}` : `ip:${ip}`;
    const buckets: RateLimitBucket[] = [this.rateLimits.globalBucket(identity)];

    const addIp = (key: string, limit: number, windowMs: number) =>
      buckets.push({ key: `endpoint:${key}:ip:${ip}`, limit, windowMs });
    const addAccount = (
      key: string,
      email: unknown,
      limit: number,
      windowMs: number,
    ) => {
      if (typeof email === 'string' && email.trim()) {
        buckets.push(
          this.rateLimits.accountBucket(key, email, limit, windowMs),
        );
      }
    };

    if (request.method === 'POST' && path.endsWith('/auth/login')) {
      addIp(
        'login',
        RATE_LIMIT_POLICIES.login.ip.limit,
        RATE_LIMIT_POLICIES.login.ip.windowMs,
      );
    } else if (request.method === 'POST' && path.endsWith('/auth/signup')) {
      addIp(
        'signup',
        RATE_LIMIT_POLICIES.signup.ip.limit,
        RATE_LIMIT_POLICIES.signup.ip.windowMs,
      );
    } else if (
      request.method === 'POST' &&
      (path.endsWith('/auth/reset-password') ||
        path.endsWith('/auth/resend-verification'))
    ) {
      const isReset = path.endsWith('/auth/reset-password');
      const ipPolicy = isReset
        ? RATE_LIMIT_POLICIES.passwordReset.ip
        : RATE_LIMIT_POLICIES.verificationResend.ip;
      const accountPolicy = isReset
        ? RATE_LIMIT_POLICIES.passwordReset.account
        : RATE_LIMIT_POLICIES.verificationResend.account;
      addIp(
        isReset ? 'password-reset' : 'verification-resend',
        ipPolicy.limit,
        ipPolicy.windowMs,
      );
      addAccount(
        isReset ? 'password-reset' : 'verification-resend',
        (request.body as { email?: unknown } | undefined)?.email,
        accountPolicy.limit,
        accountPolicy.windowMs,
      );
    } else if (
      (request.method === 'POST' && path.endsWith('/auth/verify-email')) ||
      (request.method === 'POST' && path.endsWith('/company-members/invite')) ||
      (request.method === 'PATCH' &&
        (path.endsWith('/auth/accept-invite') ||
          path.endsWith('/auth/reset-password/confirm')))
    ) {
      addIp(
        'auth-token-action',
        RATE_LIMIT_POLICIES.authTokenAction.ip.limit,
        RATE_LIMIT_POLICIES.authTokenAction.ip.windowMs,
      );
    } else if (request.method === 'POST' && path.endsWith('/auth/refresh')) {
      addIp(
        'refresh',
        RATE_LIMIT_POLICIES.refresh.ip.limit,
        RATE_LIMIT_POLICIES.refresh.ip.windowMs,
      );
    }

    try {
      await this.rateLimits.consumeAll(buckets);
    } catch (error) {
      const retryAfter = (error as Error & { retryAfterSeconds?: number })
        .retryAfterSeconds;
      if (retryAfter) response.setHeader('Retry-After', String(retryAfter));
      throw error;
    }

    return next.handle();
  }
}
