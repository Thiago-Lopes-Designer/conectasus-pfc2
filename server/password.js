import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + (await derive(password, salt, 64)).toString('hex');
}

export async function verifyPassword(password, hash) {
  const [salt, stored] = hash.split(':');
  return timingSafeEqual(await derive(password, salt, 64), Buffer.from(stored, 'hex'));
}
