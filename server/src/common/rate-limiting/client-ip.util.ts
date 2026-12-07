import { createHmac, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import type { Request } from 'express';

/** Resolves the client IP, trusting forwarded headers only when signed and fresh. */
export function resolveClientIp(
  request: Request,
  forwardingSecret: string,
): string {
  const forwardedIp = verifiedForwardedIp(request, forwardingSecret);
  if (forwardedIp) return forwardedIp;
  return (
    normalizeIp(request.ip) ??
    normalizeIp(request.socket.remoteAddress) ??
    'unknown'
  );
}

/** Validates the signed forwarding headers and returns their normalized IP. */
function verifiedForwardedIp(
  request: Request,
  secret: string,
): string | undefined {
  if (!secret) return undefined;
  const ipHeader = request.header('x-ratelimit-client-ip');
  const timestampHeader = request.header('x-ratelimit-timestamp');
  const signatureHeader = request.header('x-ratelimit-signature');
  if (!ipHeader || !timestampHeader || !signatureHeader) return undefined;

  const ip = normalizeIp(ipHeader);
  const timestamp = Number(timestampHeader);
  if (
    !ip ||
    !Number.isInteger(timestamp) ||
    Math.abs(Date.now() / 1000 - timestamp) > 60
  ) {
    return undefined;
  }
  const pathname = request.originalUrl.split('?')[0];
  const signedContext = `v1\n${timestamp}\n${request.method.toUpperCase()}\n${pathname}\n${ip}`;
  const expected = createHmac('sha256', secret).update(signedContext).digest();
  const supplied = Buffer.from(signatureHeader, 'hex');
  if (
    supplied.length !== expected.length ||
    !timingSafeEqual(supplied, expected)
  ) {
    return undefined;
  }
  return ip;
}

/**
 * Validates and normalizes an IP address into a consistent format.
 * Converts IPv4-mapped IPv6 addresses to IPv4 and standardizes IPv6 notation.
 * Returns undefined if the address is missing or invalid.
 */
function normalizeIp(value?: string): string | undefined {
  if (!value || value.includes(',')) return undefined;
  const candidate = value.trim().replace(/^\[|\]$/g, '');
  const normalized = candidate.toLowerCase().startsWith('::ffff:')
    ? candidate.slice('::ffff:'.length)
    : candidate;
  const version = isIP(normalized);
  if (!version) return undefined;
  if (version === 4) return normalized;
  return new URL(`http://[${normalized}]/`).hostname.slice(1, -1);
}
