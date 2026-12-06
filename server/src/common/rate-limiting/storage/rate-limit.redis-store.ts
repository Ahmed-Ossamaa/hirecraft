import {
  Inject,
  Injectable,
  Logger,
  OnApplicationShutdown,
  OnModuleInit,
} from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { createClient } from 'redis';
import rateLimitConfig from '../../../config/rate-limit.config';
import {
  ACCOUNT_COUNTER_SCRIPT,
  ACCOUNT_INCREMENT_SCRIPT,
  INCREMENT_SCRIPT,
  PROBE_SCRIPT,
} from './rate-limit.scripts';
import { RateLimitCounter } from '../types/rate-limit-counter.interface';

const RECOVERY_INTERVAL_MS = 5_000;

@Injectable()
export class RateLimitRedisStore
  implements OnModuleInit, OnApplicationShutdown
{
  private readonly logger = new Logger(RateLimitRedisStore.name);
  private client?: ReturnType<typeof createClient>;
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
      if (client.isOpen)
        await this.withTimeout(
          client.quit(),
          this.config.redisCommandTimeoutMs,
        );
      else client.destroy();
    } catch {
      try {
        client.destroy();
      } catch {
        // The socket may already be closed.
      }
    }
  }

  async increment(
    key: string,
    limit: number,
    windowMs: number,
  ): Promise<RateLimitCounter | undefined> {
    return this.execute(async (client) => {
      const result = (await this.withTimeout(
        client.eval(INCREMENT_SCRIPT, {
          keys: [key],
          arguments: [String(windowMs), String(limit)],
        }),
        this.config.redisCommandTimeoutMs,
      )) as number[];
      return {
        count: Number(result[0]),
        ttlMs: Math.max(0, Number(result[1])),
      };
    });
  }

  async readAccountCounter(
    key: string,
    windowMs: number,
  ): Promise<RateLimitCounter | undefined> {
    return this.execute(async (client) => {
      const result = (await this.withTimeout(
        client.eval(ACCOUNT_COUNTER_SCRIPT, {
          keys: [key],
          arguments: [String(windowMs)],
        }),
        this.config.redisCommandTimeoutMs,
      )) as number[];
      return {
        count: Number(result[0]),
        ttlMs: Math.max(0, Number(result[1])),
      };
    });
  }

  async incrementAccount(
    key: string,
    limit: number,
    windowMs: number,
  ): Promise<boolean> {
    return (
      (await this.execute(async (client) => {
        await this.withTimeout(
          client.eval(ACCOUNT_INCREMENT_SCRIPT, {
            keys: [key],
            arguments: [String(windowMs), String(limit)],
          }),
          this.config.redisCommandTimeoutMs,
        );
        return true;
      })) ?? false
    );
  }

  async delete(key: string): Promise<void> {
    await this.execute(async (client) => {
      await this.withTimeout(
        client.del(key),
        this.config.redisCommandTimeoutMs,
      );
      return true;
    });
  }

  private async execute<T>(
    operation: (client: ReturnType<typeof createClient>) => Promise<T>,
  ): Promise<T | undefined> {
    const client = this.client;
    if (!this.available || !client || this.shuttingDown) return undefined;
    try {
      return await operation(client);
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
    if (this.shuttingDown || !this.config.redisUrl || this.available)
      return Promise.resolve();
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
    let client: ReturnType<typeof createClient> | undefined;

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

      const probeKey = `${this.config.keyPrefix}health:${process.pid}`;

      await this.withTimeout(
        client.eval(PROBE_SCRIPT, {
          keys: [probeKey],
          arguments: [],
        }),
        this.config.redisCommandTimeoutMs,
      );

      if (this.shuttingDown || this.client !== client) return;

      this.available = true;

      this.logger.log('Rate-limit storage mode changed to Redis');
    } catch (error) {
      if (!client) {
        this.logger.warn(
          'Failed to construct Redis client; using in-memory fallback',
        );
        return;
      }

      if (this.client === client) {
        this.markUnavailable(client, error, initial);
      } else {
        this.destroyClient(client);
      }
    }
  }

  private markUnavailable(
    client: ReturnType<typeof createClient>,
    error: unknown,
    initial = false,
  ): void {
    if (this.shuttingDown || this.client !== client) return;
    this.client = undefined;
    const wasAvailable = this.available;
    this.available = false;
    this.destroyClient(client);
    if (wasAvailable) {
      this.logger.warn('Rate-limit storage mode changed to in-memory fallback');
    } else if (initial) {
      this.logger.warn(
        'Initial Redis rate-limit connection failed; using in-memory fallback',
      );
    }
    if (error instanceof Error && error.name !== 'RateLimitCommandTimeout') {
      this.logger.debug(
        `Redis rate-limit storage unavailable: ${error.message}`,
      );
    }
  }

  private async withTimeout<T>(
    promise: Promise<T>,
    timeoutMs: number,
  ): Promise<T> {
    let timer: NodeJS.Timeout | undefined;
    try {
      return await Promise.race([
        promise,
        new Promise<T>((_, reject) => {
          timer = setTimeout(() => {
            const error = new Error('Redis operation timed out');
            error.name = 'RateLimitCommandTimeout';
            reject(error);
          }, timeoutMs);
          timer.unref();
        }),
      ]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  private destroyClient(client: ReturnType<typeof createClient>): void {
    try {
      client.destroy();
    } catch {
      // The socket may already be closed or not have finished connecting.
    }
  }
}
