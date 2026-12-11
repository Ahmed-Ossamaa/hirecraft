import {
  Inject,
  Injectable,
  Logger,
  OnApplicationShutdown,
  OnModuleInit,
} from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { createClient } from 'redis';
import rateLimitConfig from '../../config/rate-limit.config';
import { REDIS_PROBE_SCRIPT } from './redis.scripts';

const RECOVERY_INTERVAL_MS = 5_000;
type RedisClient = ReturnType<typeof createClient>;

@Injectable()
export class RedisInfrastructureService
  implements OnModuleInit, OnApplicationShutdown
{
  private readonly logger = new Logger(RedisInfrastructureService.name);
  private client?: RedisClient;
  private connectAttempt?: Promise<void>;
  private recoveryTimer?: NodeJS.Timeout;
  private available = false;
  private shuttingDown = false;

  constructor(
    @Inject(rateLimitConfig.KEY)
    private readonly config: ConfigType<typeof rateLimitConfig>,
  ) {}

  onModuleInit(): void {
    if (!this.config.redisUrl) return;
    void this.connect(true);
    this.recoveryTimer = setInterval(
      () => void this.recover(),
      RECOVERY_INTERVAL_MS,
    );
    this.recoveryTimer.unref();
  }

  async onApplicationShutdown(): Promise<void> {
    this.shuttingDown = true;
    if (this.recoveryTimer) clearInterval(this.recoveryTimer);
    this.recoveryTimer = undefined;
    const client = this.client;
    const pendingConnect = this.connectAttempt;
    this.client = undefined;
    this.available = false;
    if (pendingConnect) await pendingConnect.catch(() => undefined);
    if (!client) return;
    try {
      if (client.isOpen) {
        await this.withTimeout(client.quit());
      } else {
        client.destroy();
      }
    } catch {
      this.destroyClient(client);
    }
  }

  async execute<T>(
    operation: (client: RedisClient) => Promise<T>,
  ): Promise<T | undefined> {
    const client = this.client;
    if (!this.available || !client || this.shuttingDown) return undefined;
    try {
      return await this.withTimeout(operation(client));
    } catch (error) {
      this.markUnavailable(client, error);
      return undefined;
    }
  }

  private async recover(): Promise<void> {
    if (this.shuttingDown || this.available || !this.config.redisUrl) return;
    await this.connect(false);
  }

  private connect(initial: boolean): Promise<void> {
    if (this.shuttingDown || !this.config.redisUrl || this.available) {
      return Promise.resolve();
    }
    if (this.connectAttempt) return this.connectAttempt;
    const attempt = this.openClient(initial);
    this.connectAttempt = attempt;
    void attempt.then(
      () => {
        if (this.connectAttempt === attempt) this.connectAttempt = undefined;
      },
      () => {
        if (this.connectAttempt === attempt) this.connectAttempt = undefined;
      },
    );
    return attempt;
  }

  private async openClient(initial: boolean): Promise<void> {
    let client: RedisClient | undefined;
    try {
      client = createClient({
        url: this.config.redisUrl,
        disableOfflineQueue: true,
        socket: {
          connectTimeout: this.config.redisConnectTimeoutMs,
          reconnectStrategy: false,
        },
      });
      this.client = client;
      const activeClient = client;
      client.on('error', (error) =>
        this.markUnavailable(activeClient, error, initial),
      );
      await this.withTimeout(
        client.connect(),
        this.config.redisConnectTimeoutMs,
      );
      if (this.shuttingDown || this.client !== client) return;
      await this.withTimeout(
        client.eval(REDIS_PROBE_SCRIPT, {
          keys: [`${this.config.redisHealthKeyPrefix}${process.pid}`],
          arguments: [],
        }),
      );
      if (this.shuttingDown || this.client !== client) return;
      this.available = true;
      this.logger.log('Redis infrastructure is available');
    } catch (error) {
      if (client && this.client === client) {
        this.markUnavailable(client, error, initial);
      } else if (client) {
        this.destroyClient(client);
      } else {
        this.logger.warn('Failed to construct Redis client; using fallbacks');
      }
    }
  }

  private markUnavailable(
    client: RedisClient,
    error: unknown,
    initial = false,
  ): void {
    if (this.shuttingDown || this.client !== client) return;
    this.client = undefined;
    const wasAvailable = this.available;
    this.available = false;
    this.destroyClient(client);
    if (wasAvailable) {
      this.logger.warn('Redis infrastructure unavailable; using fallbacks');
    } else if (initial) {
      this.logger.warn('Initial Redis connection failed; using fallbacks');
    }
    if (error instanceof Error && error.name !== 'RedisCommandTimeout') {
      this.logger.debug(`Redis infrastructure error: ${error.message}`);
    }
  }

  private async withTimeout<T>(
    promise: Promise<T>,
    timeoutMs = this.config.redisCommandTimeoutMs,
  ): Promise<T> {
    let timer: NodeJS.Timeout | undefined;
    try {
      return await Promise.race([
        promise,
        new Promise<T>((_, reject) => {
          timer = setTimeout(() => {
            const error = new Error('Redis operation timed out');
            error.name = 'RedisCommandTimeout';
            reject(error);
          }, timeoutMs);
          timer.unref();
        }),
      ]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  private destroyClient(client: RedisClient): void {
    try {
      client.destroy();
    } catch {
      // The socket may already be closed or still connecting.
    }
  }
}
