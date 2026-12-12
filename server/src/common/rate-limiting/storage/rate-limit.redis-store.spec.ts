import { RateLimitRedisStore } from './rate-limit.redis-store';
import { RedisInfrastructureService } from '../../redis/redis-infrastructure.service';
import {
  ACCOUNT_COUNTER_SCRIPT,
  ACCOUNT_INCREMENT_SCRIPT,
  INCREMENT_SCRIPT,
} from './rate-limit.scripts';

describe('RateLimitRedisStore', () => {
  it('continues to execute the existing scripts through shared Redis', async () => {
    const evalMock = jest.fn((script: string): Promise<number | number[]> => {
      if (script === ACCOUNT_INCREMENT_SCRIPT) return Promise.resolve(1);
      if (script === ACCOUNT_COUNTER_SCRIPT) return Promise.resolve([4, 5000]);
      return Promise.resolve([2, 3000]);
    });
    const redis = {
      execute: jest.fn(
        <T>(operation: (client: { eval: typeof evalMock }) => Promise<T>) =>
          operation({ eval: evalMock }),
      ),
    };
    const store = new RateLimitRedisStore(
      redis as unknown as RedisInfrastructureService,
    );

    await expect(store.increment('limit:key', 5, 10000)).resolves.toEqual({
      count: 2,
      ttlMs: 3000,
    });
    await expect(
      store.readAccountCounter('account:key', 10000),
    ).resolves.toEqual({
      count: 4,
      ttlMs: 5000,
    });
    await expect(store.incrementAccount('account:key', 3, 10000)).resolves.toBe(
      true,
    );
    expect(evalMock).toHaveBeenCalledWith(
      INCREMENT_SCRIPT,
      expect.objectContaining({ keys: ['limit:key'] }),
    );
    expect(evalMock).toHaveBeenCalledWith(
      ACCOUNT_COUNTER_SCRIPT,
      expect.objectContaining({ keys: ['account:key'] }),
    );
    expect(evalMock).toHaveBeenCalledWith(
      ACCOUNT_INCREMENT_SCRIPT,
      expect.objectContaining({ keys: ['account:key'] }),
    );
  });

  it('returns undefined so the existing memory fallback handles Redis errors', async () => {
    const store = new RateLimitRedisStore({
      execute: jest.fn().mockResolvedValue(undefined),
    } as unknown as RedisInfrastructureService);
    await expect(
      store.increment('limit:key', 5, 10000),
    ).resolves.toBeUndefined();
  });
});
