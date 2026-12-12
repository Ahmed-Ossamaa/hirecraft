import {
  Inject,
  Injectable,
  Logger,
  OnApplicationShutdown,
} from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import cacheConfig from '../../config/cache.config';
import { RedisInfrastructureService } from './redis-infrastructure.service';

interface CacheEnvelope {
  version: 1;
  value: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

@Injectable()
export class RedisCacheService implements OnApplicationShutdown {
  private readonly logger = new Logger(RedisCacheService.name);
  private readonly generations = new Map<string, number>();
  private readonly invalidationRetries = new Map<string, NodeJS.Timeout>();

  constructor(
    private readonly redis: RedisInfrastructureService,
    @Inject(cacheConfig.KEY)
    private readonly config: ConfigType<typeof cacheConfig>,
  ) {}

  onApplicationShutdown(): void {
    for (const timer of this.invalidationRetries.values()) {
      clearTimeout(timer);
    }
    this.invalidationRetries.clear();
  }

  async get<T>(
    key: string,
    isValid: (value: unknown) => value is T,
  ): Promise<T | undefined> {
    const generation = this.generation(key);
    const raw = await this.redis.execute((client) =>
      client.get(this.fullKey(key)),
    );
    if (raw === undefined || raw === null) return undefined;
    if (this.generation(key) !== generation) return undefined;

    try {
      const envelope: unknown = JSON.parse(raw);
      if (
        isRecord(envelope) &&
        envelope.version === 1 &&
        Object.prototype.hasOwnProperty.call(envelope, 'value') &&
        isValid(envelope.value)
      ) {
        return envelope.value;
      }
    } catch {
      // Invalid JSON is treated as a miss and removed below.
    }

    await this.invalidateRedisKey(key);
    this.logger.warn(`Discarded invalid cache entry for ${key}`);
    return undefined;
  }

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    await this.writeIfCurrent(key, value, ttlSeconds, this.generation(key));
  }

  private async writeIfCurrent<T>(
    key: string,
    value: T,
    ttlSeconds: number,
    generation: number,
  ): Promise<void> {
    if (!Number.isInteger(ttlSeconds) || ttlSeconds <= 0) return;
    let serialized: string;
    try {
      const json = JSON.stringify({
        version: 1,
        value,
      } satisfies CacheEnvelope);
      if (json === undefined) return;
      serialized = json;
    } catch {
      this.logger.warn(`Skipped non-serializable cache entry for ${key}`);
      return;
    }
    if (Buffer.byteLength(serialized, 'utf8') > this.config.maxEntryBytes) {
      this.logger.warn(`Skipped oversized cache entry for ${key}`);
      return;
    }

    await this.redis.execute(async (client) => {
      if (this.generation(key) === generation) {
        await client.set(this.fullKey(key), serialized, {
          expiration: { type: 'EX', value: ttlSeconds },
        });
      }
      return true;
    });
  }

  async getOrSet<T>(
    key: string,
    ttlSeconds: number,
    loader: () => Promise<T>,
    isValid: (value: unknown) => value is T,
  ): Promise<T> {
    const generation = this.generation(key);
    const cached = await this.get(key, isValid);
    if (cached !== undefined && this.generation(key) === generation) {
      return cached;
    }
    const value = await loader();
    if (this.generation(key) === generation) {
      await this.writeIfCurrent(key, value, ttlSeconds, generation);
    }
    return value;
  }

  async delete(key: string): Promise<void> {
    this.generations.set(key, this.generation(key) + 1);
    await this.invalidateRedisKey(key);
  }

  private async invalidateRedisKey(logicalKey: string): Promise<void> {
    try {
      const deleted = await this.redis.execute((client) =>
        client.del(this.fullKey(logicalKey)),
      );
      if (deleted !== undefined) return;
    } catch (error) {
      this.logger.warn(
        `Immediate cache invalidation failed for ${logicalKey}: ${String(error)}`,
      );
    }
    this.scheduleInvalidationRetry(logicalKey);
  }

  private scheduleInvalidationRetry(logicalKey: string): void {
    if (this.invalidationRetries.has(logicalKey)) return;

    const timer = setTimeout(() => {
      this.invalidationRetries.delete(logicalKey);
      void this.retryInvalidation(logicalKey).catch((error) => {
        this.logger.error(
          `Asynchronous cache invalidation retry failed for ${logicalKey}; entries will expire by TTL`,
          error instanceof Error ? error.stack : String(error),
        );
      });
    }, 5_000);
    timer.unref();
    this.invalidationRetries.set(logicalKey, timer);
  }

  private async retryInvalidation(logicalKey: string): Promise<void> {
    try {
      const deleted = await this.redis.execute((client) =>
        client.del(this.fullKey(logicalKey)),
      );
      if (deleted === undefined) {
        this.logger.warn(
          `Cache invalidation retry failed for ${logicalKey}; entries will expire by TTL`,
        );
      }
    } catch (error) {
      this.logger.error(
        `Asynchronous cache invalidation retry failed for ${logicalKey}; entries will expire by TTL`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  private generation(key: string): number {
    return this.generations.get(key) ?? 0;
  }

  private fullKey(key: string): string {
    return `${this.config.keyPrefix}${key}`;
  }
}
