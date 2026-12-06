export const INCREMENT_SCRIPT = `
local current = redis.call('GET', KEYS[1])
if not current then
  redis.call('SET', KEYS[1], 1, 'PX', ARGV[1])
  return {1, tonumber(ARGV[1])}
end
current = tonumber(current)
local ttl = redis.call('PTTL', KEYS[1])
if ttl < 0 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
end
if current <= tonumber(ARGV[2]) then
  current = redis.call('INCR', KEYS[1])
end
return {current, ttl}
`;

export const ACCOUNT_COUNTER_SCRIPT = `
local current = redis.call('GET', KEYS[1])
if not current then
  return {0, 0}
end
local ttl = redis.call('PTTL', KEYS[1])
if ttl < 0 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
end
return {tonumber(current), ttl}
`;

export const ACCOUNT_INCREMENT_SCRIPT = `
local current = redis.call('GET', KEYS[1])
if not current then
  redis.call('SET', KEYS[1], 1, 'PX', ARGV[1])
  return 1
end
if redis.call('PTTL', KEYS[1]) < 0 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
end
if tonumber(current) < tonumber(ARGV[2]) then
  return redis.call('INCR', KEYS[1])
end
return tonumber(current)
`;

export const PROBE_SCRIPT = `
redis.call('SET', KEYS[1], '1', 'PX', 1000)
return redis.call('INCR', KEYS[1])
`;
