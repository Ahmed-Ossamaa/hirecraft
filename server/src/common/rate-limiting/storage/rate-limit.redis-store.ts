import { Injectable } from '@nestjs/common';
import { RedisInfrastructureService } from '../../redis/redis-infrastructure.service';
import {
  ACCOUNT_COUNTER_SCRIPT,
  ACCOUNT_INCREMENT_SCRIPT,
  INCREMENT_SCRIPT,
} from './rate-limit.scripts';
import { RateLimitCounter } from '../types/rate-limit-counter.interface';

@Injectable()
export class RateLimitRedisStore {
  constructor(private readonly redis: RedisInfrastructureService) {}

  async increment(
    key: string,
    limit: number,
    windowMs: number,
  ): Promise<RateLimitCounter | undefined> {
    return this.redis.execute(async (client) => {
      const result = (await client.eval(INCREMENT_SCRIPT, {
        keys: [key],
        arguments: [String(windowMs), String(limit)],
      })) as number[];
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
    return this.redis.execute(async (client) => {
      const result = (await client.eval(ACCOUNT_COUNTER_SCRIPT, {
        keys: [key],
        arguments: [String(windowMs)],
      })) as number[];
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
      (await this.redis.execute(async (client) => {
        await client.eval(ACCOUNT_INCREMENT_SCRIPT, {
          keys: [key],
          arguments: [String(windowMs), String(limit)],
        });
        return true;
      })) ?? false
    );
  }

  async delete(key: string): Promise<void> {
    await this.redis.execute(async (client) => {
      await client.del(key);
      return true;
    });
  }
}
