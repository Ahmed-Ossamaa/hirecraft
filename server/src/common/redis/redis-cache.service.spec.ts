import { RedisCacheService } from './redis-cache.service';

describe('RedisCacheService', () => {
  const store = new Map<string, string>();
  let lastExpiration: unknown;
  const client = {
    get: (key: string): Promise<string | null> =>
      Promise.resolve(store.get(key) ?? null),
    set: jest.fn(
      (key: string, value: string, options: unknown): Promise<string> => {
        store.set(key, value);
        lastExpiration = options;
        return Promise.resolve('OK');
      },
    ),
    del: (key: string): Promise<number> =>
      Promise.resolve(Number(store.delete(key))),
  };
  const redis = {
    execute: jest.fn(
      <T>(operation: (redisClient: typeof client) => Promise<T>) =>
        operation(client),
    ),
  };
  const config = { keyPrefix: 'test:cache:', maxEntryBytes: 128 * 1024 };
  let cache: RedisCacheService;
  const isNullableString = (value: unknown): value is string | null =>
    value === null || typeof value === 'string';

  beforeEach(() => {
    store.clear();
    lastExpiration = undefined;
    jest.clearAllMocks();
    cache = new RedisCacheService(redis as never, config);
  });

  it('caches and returns valid null values distinctly from misses', async () => {
    const loader = jest.fn().mockResolvedValue(null);
    await expect(
      cache.getOrSet('nullable', 60, loader, isNullableString),
    ).resolves.toBeNull();
    await expect(
      cache.getOrSet('nullable', 60, loader, isNullableString),
    ).resolves.toBeNull();
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('treats invalid cached values as misses and replaces them', async () => {
    store.set('test:cache:value', '{"version":1,"value":2}');
    const loader = jest.fn().mockResolvedValue('fresh');
    await expect(
      cache.getOrSet(
        'value',
        60,
        loader,
        (value): value is string => typeof value === 'string',
      ),
    ).resolves.toBe('fresh');
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('does not cache oversized entries', async () => {
    const smallConfig = { keyPrefix: 'test:cache:', maxEntryBytes: 5 };
    cache = new RedisCacheService(redis as never, smallConfig);
    await cache.set('large', 'too large', 60);
    expect(store.size).toBe(0);
  });

  it('writes cache TTLs as explicit Redis seconds', async () => {
    await cache.set('ttl', 'value', 3600);
    expect(lastExpiration).toEqual({ expiration: { type: 'EX', value: 3600 } });
  });

  it('uses stable deterministic keys without generation suffixes', async () => {
    await cache.getOrSet(
      'stable-key',
      60,
      () => Promise.resolve('value'),
      (value): value is string => typeof value === 'string',
    );
    expect(store.has('test:cache:stable-key')).toBe(true);
    expect([...store.keys()].some((key) => /:g\d+$/.test(key))).toBe(false);
  });

  it('retries an invalidation once after five seconds without waiting for it', async () => {
    jest.useFakeTimers();
    redis.execute.mockResolvedValueOnce(undefined).mockResolvedValueOnce(1);

    await cache.delete('retry-key');
    expect(redis.execute).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(4_999);
    expect(redis.execute).toHaveBeenCalledTimes(1);

    await jest.advanceTimersByTimeAsync(1);
    expect(redis.execute).toHaveBeenCalledTimes(2);
    jest.useRealTimers();
  });

  it('deduplicates pending invalidation retries for a key and stops after one retry', async () => {
    jest.useFakeTimers();
    redis.execute
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined);

    await cache.delete('duplicate-key');
    await cache.delete('duplicate-key');
    expect(redis.execute).toHaveBeenCalledTimes(2);
    await jest.advanceTimersByTimeAsync(5_000);
    expect(redis.execute).toHaveBeenCalledTimes(3);
    await jest.advanceTimersByTimeAsync(10_000);
    expect(redis.execute).toHaveBeenCalledTimes(3);
    jest.useRealTimers();
  });

  it('clears delayed invalidation retries on shutdown', async () => {
    jest.useFakeTimers();
    redis.execute.mockResolvedValueOnce(undefined);
    await cache.delete('shutdown-key');
    cache.onApplicationShutdown();
    await jest.advanceTimersByTimeAsync(5_000);
    expect(redis.execute).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });

  it('loads directly when Redis is unavailable', async () => {
    const offline = new RedisCacheService(
      { execute: () => Promise.resolve(undefined) } as never,
      config,
    );
    const loader = jest.fn().mockResolvedValue([]);
    await expect(
      offline.getOrSet('offline', 60, loader, (value): value is unknown[] =>
        Array.isArray(value),
      ),
    ).resolves.toEqual([]);
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('does not hide loader errors', async () => {
    const error = new Error('database failure');
    await expect(
      cache.getOrSet(
        'db-error',
        60,
        () => Promise.reject(error),
        (value): value is string => typeof value === 'string',
      ),
    ).rejects.toBe(error);
  });

  it('prevents an in-flight load from repopulating after invalidation', async () => {
    let finish!: (value: string) => void;
    const loader = jest.fn(
      () => new Promise<string>((resolve) => (finish = resolve)),
    );
    const pending = cache.getOrSet(
      'race',
      60,
      loader,
      (value): value is string => typeof value === 'string',
    );
    await Promise.resolve();
    await cache.delete('race');
    finish('stale');
    await expect(pending).resolves.toBe('stale');
    expect(client.set).not.toHaveBeenCalled();
    expect(store.has('test:cache:race')).toBe(false);
  });
});
