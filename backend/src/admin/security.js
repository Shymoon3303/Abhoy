import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
const derive = promisify(scrypt);
const options = { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024 };
const dummy = 'scrypt-v1:' + '0'.repeat(32) + ':' + '0'.repeat(128);
export async function hashPassword(password) {
  if (typeof password !== 'string' || password.length < 15 || password.length > 128) throw new Error('Password must contain 15–128 characters.');
  const salt = randomBytes(16).toString('hex');
  const key = await derive(password, salt, 64, options);
  return 'scrypt-v1:' + salt + ':' + key.toString('hex');
}
export async function verifyPassword(password, stored) {
  const valid = typeof stored === 'string' && /^scrypt-v1:[a-f0-9]{32}:[a-f0-9]{128}$/.test(stored);
  const [, salt, expected] = (valid ? stored : dummy).split(':');
  const key = await derive(password, salt, 64, options);
  return timingSafeEqual(key, Buffer.from(expected, 'hex')) && valid;
}
const digest = token => createHash('sha256').update(token).digest('hex');
export function createSessions({clock = Date.now, ttl = 30 * 60 * 1000, capacity = 100} = {}) {
  const sessions = new Map();
  function prune() { for (const [key, value] of sessions) if (value.expires <= clock()) sessions.delete(key); }
  return {
    issue(actor) {
      prune();
      for (const [key,value] of sessions) if (value.actor.id === actor.id) sessions.delete(key);
      if (sessions.size >= capacity) throw new Error('Session capacity reached.');
      const token = randomBytes(32).toString('hex');
      sessions.set(digest(token), {actor, expires: clock() + ttl});
      return token;
    },
    get(token) {
      prune();
      if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) return null;
      return sessions.get(digest(token))?.actor ?? null;
    },
    revoke(token) { if (typeof token === 'string') sessions.delete(digest(token)); }
  };
}
