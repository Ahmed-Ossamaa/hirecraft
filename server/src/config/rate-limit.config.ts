import { registerAs } from '@nestjs/config';
import { getEnv } from './validate-env';

export default registerAs('rateLimit', () => {
  const env = getEnv();
  return {
    redisUrl: env.REDIS_URL,
    keyPrefix: `technically:${env.NODE_ENV}:rate-limit:`,
    redisHealthKeyPrefix: `technically:${env.NODE_ENV}:redis:health:`,
    accountHashSecret:
      env.RATE_LIMIT_ACCOUNT_HASH_SECRET ??
      'development-rate-limit-account-secret',
    forwardingSecret: env.RATE_LIMIT_FORWARDING_SECRET ?? '',
    redisConnectTimeoutMs: env.RATE_LIMIT_REDIS_CONNECT_TIMEOUT_MS ?? 1000,
    redisCommandTimeoutMs: env.RATE_LIMIT_REDIS_COMMAND_TIMEOUT_MS ?? 250,
  };
});
