import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { auth } from '@/auth';

const SESSION_COOKIE_NAME = 'turfsync_owner_session';
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

interface OwnerCredential {
  turfId: string;
  authCode: string;
  pin: string;
}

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

function getAllowedCredentials(): OwnerCredential[] {
  const jsonRaw = process.env.OWNER_CREDENTIALS_JSON;
  if (jsonRaw && jsonRaw.trim().length > 0) {
    try {
      const parsed = JSON.parse(jsonRaw) as unknown;
      if (Array.isArray(parsed)) {
        const valid = parsed.filter(
          (item): item is OwnerCredential =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as OwnerCredential).turfId === 'string' &&
            typeof (item as OwnerCredential).authCode === 'string' &&
            typeof (item as OwnerCredential).pin === 'string'
        );
        if (valid.length > 0) {
          return valid.map((c) => ({
            turfId: c.turfId.trim(),
            authCode: c.authCode.trim().toUpperCase(),
            pin: c.pin.trim(),
          }));
        }
      }
    } catch {
      // Fall through to legacy single-credential env vars
    }
  }

  const fallbackPin = (process.env.OWNER_PIN || '8492').split(',')[0]?.trim() || '8492';
  const fallbackCode = (process.env.OWNER_AUTH_CODE || 'TURF-ADMIN').trim().toUpperCase();
  return [{ turfId: 'all', authCode: fallbackCode, pin: fallbackPin }];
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

function signSessionToken(turfId: string, exp: number): string {
  const payload = Buffer.from(
    JSON.stringify({ role: 'owner', turfId, exp }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): { authenticated: boolean; turfId: string | null } {
  if (!token || !token.includes('.')) return { authenticated: false, turfId: null };
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return { authenticated: false, turfId: null };

  const expectedSig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(payload)
    .digest('base64url');

  if (!timingSafeEqualsString(sig, expectedSig)) {
    return { authenticated: false, turfId: null };
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      turfId?: string;
      exp?: number;
    };
    if (
      parsed.role !== 'owner' ||
      typeof parsed.turfId !== 'string' ||
      typeof parsed.exp !== 'number'
    ) {
      return { authenticated: false, turfId: null };
    }
    if (Date.now() >= parsed.exp * 1000) {
      return { authenticated: false, turfId: null };
    }
    return { authenticated: true, turfId: parsed.turfId };
  } catch {
    return { authenticated: false, turfId: null };
  }
}

export async function GET(req: NextRequest) {
  const cookie = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(cookie);
  return NextResponse.json(session, { status: 200 });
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

  let body: { mode?: unknown; turfId?: unknown; authCode?: unknown; pin?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { authenticated: false, error: 'Invalid request payload.' },
      { status: 400 }
    );
  }

  const submittedTurfId = typeof body.turfId === 'string' ? body.turfId.trim() : '';

  // Authorized Partner Google OAuth Whitelist Verification
  if (body.mode === 'google') {
    const session = await auth();
    const userEmail = session?.user?.email?.trim().toLowerCase() || '';
    if (!userEmail) {
      return NextResponse.json(
        { authenticated: false, error: 'Please sign in with Google first to verify partner access.' },
        { status: 401 }
      );
    }

    const whitelist = (process.env.NEXT_PUBLIC_OWNER_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    if (!whitelist.includes(userEmail)) {
      return NextResponse.json(
        {
          authenticated: false,
          error: `Access Denied: ${session?.user?.email} is not on the authorized partner whitelist.`,
        },
        { status: 403 }
      );
    }

    const sessionTurfId = submittedTurfId || 'all';
    const exp = Math.floor(now / 1000) + SESSION_TTL_SECONDS;
    const token = signSessionToken(sessionTurfId, exp);

    const response = NextResponse.json(
      { authenticated: true, turfId: sessionTurfId },
      { status: 200 }
    );
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttpsRequest(req),
      path: '/',
      maxAge: SESSION_TTL_SECONDS,
    });
    return response;
  }

  const submittedAuthCode =
    typeof body.authCode === 'string' ? body.authCode.trim().toUpperCase() : '';
  const submittedPin = typeof body.pin === 'string' ? body.pin.trim() : '';

  if (!submittedAuthCode || submittedAuthCode.length > 32) {
    return NextResponse.json(
      { authenticated: false, error: 'Please enter a valid Owner Auth Code.' },
      { status: 400 }
    );
  }

  if (!submittedPin || submittedPin.length > 16) {
    return NextResponse.json(
      { authenticated: false, error: 'Please enter a valid Manager Security PIN.' },
      { status: 400 }
    );
  }

  const credentials = getAllowedCredentials();
  let matchedCred: OwnerCredential | null = null;

  for (const cred of credentials) {
    const codeMatches = timingSafeEqualsString(submittedAuthCode, cred.authCode);
    const pinMatches = timingSafeEqualsString(submittedPin, cred.pin);
    if (codeMatches && pinMatches) {
      matchedCred = cred;
    }
  }

  const recordFailure = () => {
    const current =
      !record || now >= record.resetAt
        ? { count: 1, resetAt: now + WINDOW_MS }
        : { count: record.count + 1, resetAt: record.resetAt };
    attempts.set(ip, current);
  };

  if (!matchedCred) {
    recordFailure();
    return NextResponse.json(
      {
        authenticated: false,
        error: 'Access Denied: Invalid Owner Auth Code or Security PIN.',
      },
      { status: 401 }
    );
  }

  if (
    matchedCred.turfId !== 'all' &&
    submittedTurfId &&
    submittedTurfId !== matchedCred.turfId
  ) {
    recordFailure();
    return NextResponse.json(
      {
        authenticated: false,
        error: 'Access Denied: This Owner Auth Code is assigned to a different venue.',
      },
      { status: 403 }
    );
  }

  attempts.delete(ip);

  const sessionTurfId = matchedCred.turfId;
  const exp = Math.floor(now / 1000) + SESSION_TTL_SECONDS;
  const token = signSessionToken(sessionTurfId, exp);

  const response = NextResponse.json(
    { authenticated: true, turfId: sessionTurfId },
    { status: 200 }
  );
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
  const response = NextResponse.json(
    { authenticated: false, turfId: null },
    { status: 200 }
  );
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsRequest(req),
    path: '/',
    maxAge: 0,
  });
  return response;
}
