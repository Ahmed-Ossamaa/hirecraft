import { Global, Module } from '@nestjs/common';
import { RedisInfrastructureService } from './redis-infrastructure.service';
import { RedisCacheService } from './redis-cache.service';

@Global()
@Module({
  providers: [RedisInfrastructureService, RedisCacheService],
  exports: [RedisInfrastructureService, RedisCacheService],
})
export class RedisModule {}
