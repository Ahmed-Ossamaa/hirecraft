import { Logger } from '@nestjs/common';
import { RateLimitCounter } from '../types/rate-limit-counter.interface';
import {
  CLEANUP_INTERVAL_MS,
  MAX_MEMORY_COUNTERS,
} from '../constants/rate-limit-constants';

interface MemoryCounter {
  count: number;
  expiresAt: number;
}

export class RateLimitMemoryStore {
  private readonly logger = new Logger(RateLimitMemoryStore.name);
  private readonly counters = new Map<string, MemoryCounter>();
  private cleanupTimer?: NodeJS.Timeout;
  private capacityWarningLogged = false;

  /** Starts periodic removal of expired in-memory counters. */
  startCleanup(): void {
    if (this.cleanupTimer) return;
    this.cleanupTimer = setInterval(() => this.cleanup(), CLEANUP_INTERVAL_MS);
    this.cleanupTimer.unref();
  }

  /** Stops the periodic counter cleanup timer. */
  stopCleanup(): void {
    if (this.cleanupTimer) clearInterval(this.cleanupTimer);
    this.cleanupTimer = undefined;
  }

  /** Increments a windowed counter and returns its count and remaining time. */
  increment(key: string, limit: number, windowMs: number): RateLimitCounter {
    const now = Date.now();
    let counter = this.counters.get(key);
    if (counter && counter.expiresAt <= now) {
      this.counters.delete(key);
      counter = undefined;
    }
    if (!counter) {
      this.ensureCapacity();
      counter = { count: 0, expiresAt: now + windowMs };
      this.counters.set(key, counter);
    }
    if (counter.count <= limit) counter.count += 1;
    return {
      count: counter.count,
      ttlMs: Math.max(0, counter.expiresAt - now),
    };
  }

  /** Increments a counter without allowing it to grow beyond the limit. */
  incrementCapped(key: string, limit: number, windowMs: number): void {
    const now = Date.now();
    let counter = this.counters.get(key);
    if (counter && counter.expiresAt <= now) {
      this.counters.delete(key);
      counter = undefined;
    }
    if (!counter) {
      this.ensureCapacity();
      counter = { count: 0, expiresAt: now + windowMs };
      this.counters.set(key, counter);
    }
    if (counter.count < limit) counter.count += 1;
  }

  /** Reads a counter, treating expired or missing entries as zero. */
  read(key: string): RateLimitCounter {
    const now = Date.now();
    const counter = this.counters.get(key);
    if (!counter || counter.expiresAt <= now) {
      if (counter) this.counters.delete(key);
      return { count: 0, ttlMs: 0 };
    }
    return { count: counter.count, ttlMs: counter.expiresAt - now };
  }

  delete(key: string): void {
    this.counters.delete(key);
  }

  get size(): number {
    return this.counters.size;
  }

  private ensureCapacity(): void {
    if (this.counters.size < MAX_MEMORY_COUNTERS) return;
    const oldestKey = this.counters.keys().next().value as string | undefined;
    if (oldestKey !== undefined) this.counters.delete(oldestKey);
    if (!this.capacityWarningLogged) {
      this.capacityWarningLogged = true;
      this.logger.warn(
        'In-memory rate-limit capacity reached; evicting oldest counter',
      );
    }
  }

  private cleanup(now = Date.now()): void {
    for (const [key, counter] of this.counters) {
      if (counter.expiresAt <= now) this.counters.delete(key);
    }
    if (this.counters.size < MAX_MEMORY_COUNTERS / 2) {
      this.capacityWarningLogged = false;
    }
  }
}
