import {
  Inject,
  Injectable,
  OnApplicationShutdown,
  OnModuleInit,
} from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import rateLimitConfig from '../../../config/rate-limit.config';
import { RateLimitMemoryStore } from './rate-limit.memory-store';
import type { RateLimitCounter } from '../types/rate-limit-counter.interface';
import { RateLimitRedisStore } from './rate-limit.redis-store';

@Injectable()
export class RateLimitStorage implements OnModuleInit, OnApplicationShutdown {
  private readonly memory: RateLimitMemoryStore;

  constructor(
    private readonly redis: RateLimitRedisStore,
    @Inject(rateLimitConfig.KEY)
    private readonly config: ConfigType<typeof rateLimitConfig>,
  ) {
    this.memory = new RateLimitMemoryStore();
  }

  onModuleInit(): void {
    this.memory.startCleanup();
  }

  onApplicationShutdown(): void {
    this.memory.stopCleanup();
  }

  async increment(
    key: string,
    limit: number,
    windowMs: number,
  ): Promise<RateLimitCounter> {
    const fullKey = this.config.keyPrefix + key;
    return (
      (await this.redis.increment(fullKey, limit, windowMs)) ??
      this.memory.increment(fullKey, limit, windowMs)
    );
  }

  async readAccountCounter(
    key: string,
    windowMs: number,
  ): Promise<RateLimitCounter> {
    const fullKey = this.config.keyPrefix + key;
    return (
      (await this.redis.readAccountCounter(fullKey, windowMs)) ??
      this.memory.read(fullKey)
    );
  }

  async incrementAccount(
    key: string,
    limit: number,
    windowMs: number,
  ): Promise<void> {
    const fullKey = this.config.keyPrefix + key;
    const storedInRedis = await this.redis.incrementAccount(
      fullKey,
      limit,
      windowMs,
    );
    if (!storedInRedis) this.memory.incrementCapped(fullKey, limit, windowMs);
  }

  async delete(key: string): Promise<void> {
    const fullKey = this.config.keyPrefix + key;
    this.memory.delete(fullKey);
    await this.redis.delete(fullKey);
  }
}
