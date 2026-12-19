import { createHash, timingSafeEqual } from 'node:crypto';

// Refresh JWTs are generated credentials; hash the complete signed token.
export const hashRefreshToken = (token: string): string =>
  createHash('sha256').update(token).digest('hex');

export function verifyRefreshToken(token: string, storedHash: string): boolean {
  if (!/^[a-f0-9]{64}$/.test(storedHash)) return false;
  return timingSafeEqual(
    Buffer.from(hashRefreshToken(token), 'hex'),
    Buffer.from(storedHash, 'hex'),
  );
}
