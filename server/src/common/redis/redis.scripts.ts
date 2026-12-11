export const REDIS_PROBE_SCRIPT = `
redis.call('SET', KEYS[1], '1', 'PX', 1000)
return redis.call('INCR', KEYS[1])
`;
