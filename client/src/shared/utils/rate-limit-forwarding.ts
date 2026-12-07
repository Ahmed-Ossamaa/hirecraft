import 'server-only';
import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';

export function signedRateLimitForwardingHeaders(
  request: Request,
  backendUrl: URL,
): Record<string, string> {
  const secret = process.env.RATE_LIMIT_FORWARDING_SECRET;
  if (!secret) return {};

  const clientIp = normalizeIp(
    request.headers.get('x-forwarded-for') ?? undefined,
  );
  if (!clientIp) return {};

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const method = 'POST';
  const context = `v1\n${timestamp}\n${method}\n${backendUrl.pathname}\n${clientIp}`;
  const signature = createHmac('sha256', secret).update(context).digest('hex');

  return {
    'X-RateLimit-Client-IP': clientIp,
    'X-RateLimit-Timestamp': timestamp,
    'X-RateLimit-Signature': signature,
  };
}

function normalizeIp(value?: string): string | undefined {
  if (!value || value.includes(',')) return undefined;
  const unwrapped = value.trim().replace(/^\[|\]$/g, '');
  const candidate = unwrapped.toLowerCase().startsWith('::ffff:')
    ? unwrapped.slice('::ffff:'.length)
    : unwrapped;
  const version = isIP(candidate);
  if (!version) return undefined;
  if (version === 4) return candidate;
  return new URL(`http://[${candidate}]/`).hostname.slice(1, -1);
}
