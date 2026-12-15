import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

const SESSION_COOKIE_NAME = 'turfsync_owner_session';
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const globalForAuth = globalThis as typeof globalThis & {
  __turfsyncAuthSecret?: string;
  __turfsyncPinAttempts?: Map<string, RateLimitEntry>;
};

function getAuthSecret(): string {
  if (process.env.OWNER_AUTH_SECRET && process.env.OWNER_AUTH_SECRET.length >= 16) {
    return process.env.OWNER_AUTH_SECRET;
  }
  if (!globalForAuth.__turfsyncAuthSecret) {
    globalForAuth.__turfsyncAuthSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalForAuth.__turfsyncAuthSecret;
}

function getAllowedPins(): string[] {
  const envPin = process.env.OWNER_PIN;
  if (envPin && envPin.trim().length > 0) {
    return envPin
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
  }
  // Server-side fallback only (never shipped in client bundle)
  return ['8492'];
}

function getAttemptsStore(): Map<string, RateLimitEntry> {
  if (!globalForAuth.__turfsyncPinAttempts) {
    globalForAuth.__turfsyncPinAttempts = new Map<string, RateLimitEntry>();
  }
  return globalForAuth.__turfsyncPinAttempts;
}

function isHttpsRequest(req: NextRequest): boolean {
  return (
    req.nextUrl.protocol === 'https:' ||
    req.headers.get('x-forwarded-proto') === 'https'
  );
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.headers.get('x-real-ip') || 'local';
}

function timingSafeEqualsString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signSessionToken(exp: number): string {
  const payload = Buffer.from(JSON.stringify({ role: 'owner', exp }), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): boolean {
  if (!token || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(payload)
    .digest('base64url');

  if (!timingSafeEqualsString(sig, expectedSig)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    if (parsed.role !== 'owner' || typeof parsed.exp !== 'number') {
      return false;
    }
    return Date.now() < parsed.exp * 1000;
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest) {
  const cookie = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const authenticated = verifySessionToken(cookie);
  return NextResponse.json({ authenticated }, { status: 200 });
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const attempts = getAttemptsStore();
  const now = Date.now();
  const record = attempts.get(ip);

  if (record && now < record.resetAt && record.count >= MAX_ATTEMPTS) {
    const retryAfterSec = Math.ceil((record.resetAt - now) / 1000);
    return NextResponse.json(
      {
        authenticated: false,
        error: `Too many failed attempts. Try again in ${Math.ceil(retryAfterSec / 60)} minute(s).`,
      },
      { status: 429, headers: { 'Retry-After': String(retryAfterSec) } }
    );
  }

  let body: { pin?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { authenticated: false, error: 'Invalid request payload.' },
      { status: 400 }
    );
  }

  const submittedPin = typeof body.pin === 'string' ? body.pin.trim() : '';
  if (!submittedPin || submittedPin.length > 16) {
    return NextResponse.json(
      { authenticated: false, error: 'Please enter a valid Manager PIN.' },
      { status: 400 }
    );
  }

  const allowedPins = getAllowedPins();
  const isValid = allowedPins.some((allowed) => timingSafeEqualsString(submittedPin, allowed));

  if (!isValid) {
    const current = !record || now >= record.resetAt
      ? { count: 1, resetAt: now + WINDOW_MS }
      : { count: record.count + 1, resetAt: record.resetAt };
    attempts.set(ip, current);

    return NextResponse.json(
      { authenticated: false, error: 'Access Denied: Invalid Manager PIN.' },
      { status: 401 }
    );
  }

  attempts.delete(ip);

  const exp = Math.floor(now / 1000) + SESSION_TTL_SECONDS;
  const token = signSessionToken(exp);

  const response = NextResponse.json({ authenticated: true }, { status: 200 });
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsRequest(req),
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });

  return response;
}

export async function DELETE(req: NextRequest) {
  const response = NextResponse.json({ authenticated: false }, { status: 200 });
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsRequest(req),
    path: '/',
    maxAge: 0,
  });
  return response;
}
