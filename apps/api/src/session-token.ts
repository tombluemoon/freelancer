import { createHmac, timingSafeEqual } from 'node:crypto';

const DEFAULT_SECRET = 'local-dev-secret';

function getSecret() {
  return process.env.AUTH_SESSION_SECRET || DEFAULT_SECRET;
}

export function createSessionToken(userId: string) {
  const signature = createHmac('sha256', getSecret()).update(userId).digest('hex');
  return `${userId}.${signature}`;
}

export function parseSessionToken(token?: string | null) {
  if (!token) {
    return null;
  }

  const [userId, signature] = token.split('.');
  if (!userId || !signature) {
    return null;
  }

  const expected = createHmac('sha256', getSecret()).update(userId).digest('hex');
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (signatureBuffer.length !== expectedBuffer.length) {
    return null;
  }

  return timingSafeEqual(signatureBuffer, expectedBuffer) ? userId : null;
}
