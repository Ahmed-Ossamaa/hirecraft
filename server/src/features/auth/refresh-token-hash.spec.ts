import * as bcrypt from 'bcrypt';
import { createHash } from 'node:crypto';
import { JwtService } from '@nestjs/jwt';
import { hashRefreshToken, verifyRefreshToken } from './refresh-token-hash';

describe('complete refresh-token hashing', () => {
  const jwt = new JwtService();
  const claims = {
    sub: '019b18e3-0000-7000-8000-000000000001',
    email: 'user@example.test',
    userType: 'CANDIDATE',
  };
  const first = jwt.sign({ ...claims, iat: 100 }, { secret: 'test' });
  const second = jwt.sign({ ...claims, iat: 101 }, { secret: 'test' });

  it('rejects a previous JWT with the same first 72 bytes after session replacement', () => {
    expect(first.slice(0, 72)).toBe(second.slice(0, 72));
    const hash = hashRefreshToken(second);
    expect(verifyRefreshToken(second, hash)).toBe(true);
    expect(verifyRefreshToken(first, hash)).toBe(false);
  });

  it('rejects both previous bcrypt formats so existing users must log in again', async () => {
    const legacy = await bcrypt.hash(first, 4);
    const previous = await bcrypt.hash(
      createHash('sha256').update(first).digest('hex'),
      4,
    );
    expect(verifyRefreshToken(first, legacy)).toBe(false);
    expect(verifyRefreshToken(first, previous)).toBe(false);
    expect(verifyRefreshToken(first, hashRefreshToken(first))).toBe(true);
  });

  it.each(['', 'invalid', '0'.repeat(63), 'g'.repeat(64), '0'.repeat(66)])(
    'rejects malformed stored verifiers without throwing: %s',
    (stored) => {
      expect(verifyRefreshToken(first, stored)).toBe(false);
    },
  );
});
