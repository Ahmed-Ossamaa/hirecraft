import { registerAs } from '@nestjs/config';
import { getEnv } from './validate-env';

export default registerAs('cache', () => {
  const env = getEnv();
  return {
    keyPrefix: `technically:${env.NODE_ENV}:cache:v1:`,
    maxEntryBytes: 128 * 1024,
  };
});
