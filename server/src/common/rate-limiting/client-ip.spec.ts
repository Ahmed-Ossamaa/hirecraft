import { createHmac } from 'node:crypto';
import { Request } from 'express';
import { resolveClientIp } from './client-ip.util';

describe('RateLimitService client IP attribution', () => {
  const secret = 'test-forwarding-secret';
  it('uses the signed BFF IP when method, path, timestamp, and IP match', () => {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const ip = '2001:0db8:0:0:0:0:0:1';
    const context = `v1\n${timestamp}\nPOST\n/api/v1/auth/login\n2001:db8::1`;
    const signature = createHmac('sha256', secret)
      .update(context)
      .digest('hex');
    expect(
      resolveClientIp(
        request({
          'x-ratelimit-client-ip': ip,
          'x-ratelimit-timestamp': timestamp,
          'x-ratelimit-signature': signature,
        }),
        secret,
      ),
    ).toBe('2001:db8::1');
  });

  it('ignores an unsigned spoofed forwarding header and uses the proxy-selected address', () => {
    expect(
      resolveClientIp(
        request({ 'x-forwarded-for': '198.51.100.200' }, '198.51.100.8'),
        secret,
      ),
    ).toBe('198.51.100.8');
  });
});

function request(headers: Record<string, string>, ip = '203.0.113.4') {
  return {
    header: (key: string) => headers[key.toLowerCase()],
    originalUrl: '/api/v1/auth/login?next=ignored',
    method: 'POST',
    ip,
    socket: { remoteAddress: '10.0.0.1' },
  } as unknown as Request;
}
