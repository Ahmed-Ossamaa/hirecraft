import { ExecutionContext } from '@nestjs/common';
import { firstValueFrom, of } from 'rxjs';
import { RateLimitInterceptor } from './rate-limit.interceptor';
import { RateLimitBucket } from './rate-limit.service';
import { RATE_LIMIT_POLICIES } from './rate-limit.policies';

describe('RateLimitInterceptor', () => {
  it('shares the global bucket across endpoints for a verified request user', async () => {
    const calls: RateLimitBucket[][] = [];
    const rateLimits = {
      clientIp: () => '203.0.113.10',
      globalBucket: (identity: string) => ({
        key: `global:${identity}`,
        ...RATE_LIMIT_POLICIES.global,
      }),
      consumeAll: jest.fn(async (buckets: RateLimitBucket[]) => {
        calls.push(buckets);
      }),
    };
    const interceptor = new RateLimitInterceptor(rateLimits as never);

    for (const path of ['/api/v1/jobs', '/api/v1/plans']) {
      const request = { method: 'GET', path, user: { id: 'verified-user' } };
      const context = httpContext(request);
      await firstValueFrom(
        await interceptor.intercept(context, { handle: () => of(undefined) }),
      );
    }

    expect(calls[0][0].key).toBe('global:user:verified-user');
    expect(calls[1][0].key).toBe('global:user:verified-user');
  });

  it('evaluates global and refresh IP buckets independently', async () => {
    let buckets: RateLimitBucket[] = [];
    const rateLimits = {
      clientIp: () => '203.0.113.10',
      globalBucket: (identity: string) => ({
        key: `global:${identity}`,
        ...RATE_LIMIT_POLICIES.global,
      }),
      consumeAll: jest.fn(async (applicable: RateLimitBucket[]) => {
        buckets = applicable;
      }),
    };
    const interceptor = new RateLimitInterceptor(rateLimits as never);
    await firstValueFrom(
      await interceptor.intercept(
        httpContext({ method: 'POST', path: '/api/v1/auth/refresh' }),
        { handle: () => of(undefined) },
      ),
    );

    expect(buckets.map(({ key }) => key)).toEqual([
      'global:ip:203.0.113.10',
      'endpoint:refresh:ip:203.0.113.10',
    ]);
  });

  it('applies an IP bucket to company invitation creation', async () => {
    let buckets: RateLimitBucket[] = [];
    const rateLimits = {
      clientIp: () => '203.0.113.10',
      globalBucket: (identity: string) => ({
        key: `global:${identity}`,
        ...RATE_LIMIT_POLICIES.global,
      }),
      consumeAll: jest.fn(async (applicable: RateLimitBucket[]) => {
        buckets = applicable;
      }),
    };
    const interceptor = new RateLimitInterceptor(rateLimits as never);
    await firstValueFrom(
      await interceptor.intercept(
        httpContext({
          method: 'POST',
          path: '/api/v1/company-members/invite',
          user: { id: 'verified-user' },
        }),
        { handle: () => of(undefined) },
      ),
    );

    expect(buckets.map(({ key }) => key)).toContain(
      'endpoint:auth-token-action:ip:203.0.113.10',
    );
  });
});

function httpContext(request: unknown): ExecutionContext {
  return {
    getType: () => 'http',
    switchToHttp: () => ({
      getRequest: () => request,
      getResponse: () => ({ setHeader: jest.fn() }),
    }),
  } as unknown as ExecutionContext;
}
