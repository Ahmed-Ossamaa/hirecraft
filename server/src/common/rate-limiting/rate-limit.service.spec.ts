import { RateLimitService, RateLimitBucket } from './rate-limit.service';
import { RateLimitStorage } from './storage/rate-limit.storage';
import { RateLimitMemoryStore } from './storage/rate-limit.memory-store';
import {
  ACCOUNT_COUNTER_SCRIPT,
  INCREMENT_SCRIPT,
} from './storage/rate-limit.scripts';

const config = {
  redisUrl: undefined,
  keyPrefix: 'test:rate-limit:',
  redisHealthKeyPrefix: 'test:redis:health:',
  accountHashSecret: 'test-secret',
  forwardingSecret: '',
  redisConnectTimeoutMs: 1000,
  redisCommandTimeoutMs: 250,
};

function createService() {
  const redis = {
    increment: jest.fn(() => Promise.resolve(undefined)),
    readAccountCounter: jest.fn(() => Promise.resolve(undefined)),
    incrementAccount: jest.fn(() => Promise.resolve(false)),
    delete: jest.fn(() => Promise.resolve(undefined)),
  };
  const storage = new RateLimitStorage(redis as never, config);
  const memory = (storage as unknown as { memory: RateLimitMemoryStore })
    .memory;
  return {
    service: new RateLimitService(storage, config),
    storage,
    memory,
    redis,
  };
}

const bucket = (key: string, limit: number): RateLimitBucket => ({
  key,
  limit,
  windowMs: 60_000,
});

describe('RateLimitService', () => {
  it('enforces independent in-memory buckets and keeps a fixed expiry after rejection', async () => {
    const { service } = createService();
    await service.consume(bucket('global:user:a', 2));
    await service.consume(bucket('endpoint:x:user:a', 1));
    await service.consume(bucket('global:user:a', 2));

    await expect(
      service.consume(bucket('endpoint:x:user:a', 1)),
    ).rejects.toHaveProperty('retryAfterSeconds', expect.any(Number));
    await expect(
      service.consume(bucket('global:user:a', 2)),
    ).rejects.toHaveProperty('retryAfterSeconds', expect.any(Number));
    await expect(
      service.consume(bucket('endpoint:y:user:a', 1)),
    ).resolves.toBeUndefined();
  });

  it('enforces concurrent memory increments without losing updates', async () => {
    const { service } = createService();
    const attempts = await Promise.allSettled(
      Array.from({ length: 30 }, () => service.consume(bucket('parallel', 7))),
    );
    expect(
      attempts.filter((attempt) => attempt.status === 'fulfilled'),
    ).toHaveLength(7);
    expect(
      attempts.filter((attempt) => attempt.status === 'rejected'),
    ).toHaveLength(23);
  });

  it('expires blocked counters at the original window end', async () => {
    const clock = jest.spyOn(Date, 'now').mockReturnValue(1_000_000);
    const { service } = createService();
    await service.consume(bucket('fixed-window', 1));
    await expect(
      service.consume(bucket('fixed-window', 1)),
    ).rejects.toMatchObject({
      retryAfterSeconds: 60,
    });
    clock.mockReturnValue(1_055_000);
    await expect(
      service.consume(bucket('fixed-window', 1)),
    ).rejects.toMatchObject({
      retryAfterSeconds: 5,
    });
    clock.mockReturnValue(1_061_000);
    await expect(
      service.consume(bucket('fixed-window', 1)),
    ).resolves.toBeUndefined();
    clock.mockRestore();
  });

  it('evicts the oldest in-memory counter in constant time at capacity', async () => {
    const { service, storage, memory } = createService();
    const counters = (memory as unknown as { counters: Map<string, unknown> })
      .counters;
    const now = Date.now();
    for (let index = 0; index < 50_000; index += 1) {
      counters.set(`test:rate-limit:filled-${index}`, {
        count: 1,
        expiresAt: now + 60_000,
      });
    }

    await service.consume(bucket('new-key', 1));
    expect(memory.size).toBe(50_000);
    expect(counters.has('test:rate-limit:filled-0')).toBe(false);
    expect(counters.has('test:rate-limit:new-key')).toBe(true);
    expect(storage).toBeDefined();
  });

  it('keeps account failure counters capped consistently with Redis', async () => {
    const { service, memory } = createService();
    await service.recordLoginFailure('person@example.com');
    await service.recordLoginFailure('PERSON@example.com');
    await service.recordLoginFailure('person@example.com');
    await service.recordLoginFailure('person@example.com');
    await service.recordLoginFailure('person@example.com');
    await service.recordLoginFailure('person@example.com');
    await expect(
      service.assertLoginAccountAllowed('person@example.com'),
    ).rejects.toMatchObject({ status: 429 });
    const [key, counter] = [
      ...(memory as unknown as { counters: Map<string, { count: number }> })
        .counters,
    ].find(([entry]) => entry.includes('account:login-failures:'))!;
    expect(key).toContain('account:login-failures:');
    expect(counter.count).toBe(5);
  });

  it('retrieves an account counter and TTL atomically in the Redis script', () => {
    expect(ACCOUNT_COUNTER_SCRIPT).toContain("redis.call('GET', KEYS[1])");
    expect(ACCOUNT_COUNTER_SCRIPT).toContain("redis.call('PTTL', KEYS[1])");
    expect(ACCOUNT_COUNTER_SCRIPT).toContain('return {tonumber(current), ttl}');
    expect(ACCOUNT_COUNTER_SCRIPT).toContain('return {0, 0}');
    expect(ACCOUNT_COUNTER_SCRIPT).not.toContain("redis.call('SET'");
    expect(INCREMENT_SCRIPT).toContain(
      "redis.call('SET', KEYS[1], 1, 'PX', ARGV[1])",
    );
  });

  it('uses the same HMAC account key after email normalization', () => {
    const { service } = createService();
    expect(
      service.accountBucket('reset', '  Person@Example.com ', 3, 1000).key,
    ).toBe(service.accountBucket('reset', 'person@example.com', 3, 1000).key);
  });
});
