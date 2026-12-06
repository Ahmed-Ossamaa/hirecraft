import { Global, Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { RateLimitService } from './rate-limit.service';
import { RateLimitInterceptor } from './rate-limit.interceptor';
import { RateLimitStorage } from './storage/rate-limit.storage';
import { RateLimitRedisStore } from './storage/rate-limit.redis-store';

@Global()
@Module({
  providers: [
    RateLimitService,
    RateLimitStorage,
    RateLimitRedisStore,
    { provide: APP_INTERCEPTOR, useClass: RateLimitInterceptor },
  ],
  exports: [RateLimitService],
})
export class RateLimitingModule {}
