import { createClient } from 'redis';
import { RateLimitRedisStore } from './rate-limit.redis-store';
import { PROBE_SCRIPT } from './rate-limit.scripts';

jest.mock('redis', () => ({ createClient: jest.fn() }));

type FakeClient = {
  isOpen: boolean;
  on: jest.Mock;
  connect: jest.Mock;
  eval: jest.Mock;
  quit: jest.Mock;
  destroy: jest.Mock;
  emit: (event: string, value: unknown) => void;
};

function fakeClient(connect: () => Promise<void> = async () => undefined) {
  const handlers = new Map<string, (value: unknown) => void>();
  const client: FakeClient = {
    isOpen: false,
    on: jest.fn((event: string, handler: (value: unknown) => void) => {
      handlers.set(event, handler);
    }),
    connect: jest.fn(async () => {
      await connect();
      client.isOpen = true;
    }),
    eval: jest.fn(async (script: string) =>
      script === PROBE_SCRIPT ? 2 : [1, 60_000],
    ),
    quit: jest.fn(async () => {
      client.isOpen = false;
    }),
    destroy: jest.fn(() => {
      client.isOpen = false;
    }),
    emit: (event, value) => handlers.get(event)?.(value),
  };
  return client;
}

const redisConfig = {
  redisUrl: 'redis://localhost:6379',
  keyPrefix: 'test:rate-limit:',
  accountHashSecret: 'test-secret',
  forwardingSecret: '',
  redisConnectTimeoutMs: 1000,
  redisCommandTimeoutMs: 250,
};

describe('RateLimitRedisStore lifecycle', () => {
  const createClientMock = createClient as unknown as jest.Mock;

  beforeEach(() => jest.clearAllMocks());

  it('shares one pending connection attempt and stops recovery during shutdown', async () => {
    let finishConnect!: () => void;
    const connection = new Promise<void>((resolve) => {
      finishConnect = resolve;
    });
    const client = fakeClient(() => connection);
    createClientMock.mockReturnValue(client);
    const store = new RateLimitRedisStore(redisConfig);

    store.onModuleInit();
    const firstRecovery = (
      store as unknown as { recover: () => Promise<void> }
    ).recover();
    const secondRecovery = (
      store as unknown as { recover: () => Promise<void> }
    ).recover();
    expect(createClientMock).toHaveBeenCalledTimes(1);

    finishConnect();
    await Promise.all([firstRecovery, secondRecovery]);
    expect((store as unknown as { available: boolean }).available).toBe(true);

    await store.onApplicationShutdown();
    await (store as unknown as { recover: () => Promise<void> }).recover();
    expect(createClientMock).toHaveBeenCalledTimes(1);
    expect(client.quit).toHaveBeenCalledTimes(1);
  });

  it('ignores error events from an obsolete Redis client after recovery', async () => {
    const obsoleteClient = fakeClient(async () => {
      throw new Error('offline');
    });
    const currentClient = fakeClient();
    createClientMock
      .mockReturnValueOnce(obsoleteClient)
      .mockReturnValueOnce(currentClient);
    const store = new RateLimitRedisStore(redisConfig);

    store.onModuleInit();
    await (store as unknown as { connectAttempt: Promise<void> })
      .connectAttempt;
    await (store as unknown as { recover: () => Promise<void> }).recover();
    expect((store as unknown as { available: boolean }).available).toBe(true);

    obsoleteClient.emit('error', new Error('late old-client error'));
    expect((store as unknown as { available: boolean }).available).toBe(true);
    await store.onApplicationShutdown();
  });
});
