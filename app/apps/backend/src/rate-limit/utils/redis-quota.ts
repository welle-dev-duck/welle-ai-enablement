// Better Auth extends the inactivity window only when it accepts a request.
export const consumeAuthQuota = `
local count = tonumber(redis.call('GET', KEYS[1]) or '0')
if count >= tonumber(ARGV[1]) then
  return math.max(1, math.ceil(redis.call('PTTL', KEYS[1]) / 1000))
end
redis.call('SET', KEYS[1], count + 1, 'PX', ARGV[2])
return 0
`;

// Store only the active sliding window. A fixed block expires independently;
// clearing the hits when blocking gives the client a fresh quota on recovery.
export const consumeNestQuota = `
local ttl = tonumber(ARGV[1])
local limit = tonumber(ARGV[2])
local block = tonumber(ARGV[3])
local blockedFor = redis.call('PTTL', KEYS[2])
if blockedFor >= 0 then
  return { limit + 1, math.ceil(ttl / 1000), math.max(1, math.ceil(blockedFor / 1000)) }
end

local instant = redis.call('TIME')
local now = tonumber(instant[1]) * 1000000 + tonumber(instant[2])
redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', string.format('%.0f', now))
local hits = redis.call('ZCARD', KEYS[1])
if hits >= limit and block > 0 then
  redis.call('DEL', KEYS[1])
  redis.call('SET', KEYS[2], '1', 'PX', block)
  return { hits + 1, math.ceil(ttl / 1000), math.ceil(block / 1000) }
end
if hits < limit then
  local member = instant[1] .. ':' .. instant[2] .. ':' .. hits
  redis.call('ZADD', KEYS[1], string.format('%.0f', now + ttl * 1000), member)
  redis.call('PEXPIRE', KEYS[1], ttl)
end
local firstHit = redis.call('ZRANGE', KEYS[1], 0, 0, 'WITHSCORES')
local expiresIn = math.ceil((tonumber(firstHit[2]) - now) / 1000000)
return { hits + 1, expiresIn, hits >= limit and expiresIn or 0 }
`;
