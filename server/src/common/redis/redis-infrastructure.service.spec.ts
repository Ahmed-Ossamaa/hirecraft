import { createClient } from 'redis';
import { RedisInfrastructureService } from './redis-infrastructure.service';
import { REDIS_PROBE_SCRIPT } from './redis.scripts';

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

function fakeClient(connect: () => Promise<void> = () => Promise.resolve()) {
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
    eval: jest.fn((script: string) =>
      Promise.resolve(script === REDIS_PROBE_SCRIPT ? 2 : [1, 1000]),
    ),
    quit: jest.fn(() => {
      client.isOpen = false;
      return Promise.resolve();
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
  redisHealthKeyPrefix: 'test:redis:health:',
  accountHashSecret: 'test-secret',
  forwardingSecret: '',
  redisConnectTimeoutMs: 1000,
  redisCommandTimeoutMs: 250,
};

describe('RedisInfrastructureService lifecycle', () => {
  const createClientMock = createClient as unknown as jest.Mock;

  beforeEach(() => jest.clearAllMocks());

  it('shares a pending connection attempt and shuts down cleanly', async () => {
    let finishConnect!: () => void;
    const connection = new Promise<void>((resolve) => {
      finishConnect = resolve;
    });
    const client = fakeClient(() => connection);
    createClientMock.mockReturnValue(client);
    const redis = new RedisInfrastructureService(redisConfig);

    redis.onModuleInit();
    const first = (
      redis as unknown as { recover: () => Promise<void> }
    ).recover();
    const second = (
      redis as unknown as { recover: () => Promise<void> }
    ).recover();
    expect(createClientMock).toHaveBeenCalledTimes(1);

    finishConnect();
    await Promise.all([first, second]);
    expect(client.eval).toHaveBeenCalledWith(
      REDIS_PROBE_SCRIPT,
      expect.objectContaining({
        keys: [expect.stringMatching(/^test:redis:health:/)],
      }),
    );
    await expect(redis.execute(() => Promise.resolve(3))).resolves.toBe(3);
    await redis.onApplicationShutdown();
    expect(client.quit).toHaveBeenCalledTimes(1);
  });

  it('recovers after a Redis error and ignores an obsolete client error', async () => {
    const obsolete = fakeClient(() => Promise.reject(new Error('offline')));
    const current = fakeClient();
    createClientMock.mockReturnValueOnce(obsolete).mockReturnValueOnce(current);
    const redis = new RedisInfrastructureService(redisConfig);
    redis.onModuleInit();
    await (redis as unknown as { connectAttempt: Promise<void> })
      .connectAttempt;
    await (redis as unknown as { recover: () => Promise<void> }).recover();
    expect(await redis.execute(() => Promise.resolve('ready'))).toBe('ready');
    obsolete.emit('error', new Error('late error'));
    expect(await redis.execute(() => Promise.resolve('still ready'))).toBe(
      'still ready',
    );
    await redis.onApplicationShutdown();
  });
});
