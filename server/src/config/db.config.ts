import { registerAs } from '@nestjs/config';
import { getEnv } from './validate-env';

export default registerAs('db', () => {
  const env = getEnv();

  const commonConfig = {
    type: 'postgres' as const,
    autoLoadEntities: env.DATABASE_AUTO_LOAD_ENTITIES === 'true',
    synchronize:
      env.DATABASE_SYNCHRONIZE === undefined
        ? env.NODE_ENV !== 'production'
        : env.DATABASE_SYNCHRONIZE === 'true',
    timezone: 'Z',
  };

  if (env.DATABASE_URL_POOLED) {
    return {
      ...commonConfig,
      url: env.DATABASE_URL_POOLED,
    };
  }

  return {
    ...commonConfig,
    host: env.DATABASE_HOST,
    port: env.DATABASE_PORT,
    username: env.DATABASE_USER,
    password: env.DATABASE_PASSWORD,
    database: env.DATABASE_NAME,
  };
});
