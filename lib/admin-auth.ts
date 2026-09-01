import "server-only";

import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const SESSION_COOKIE = "zands_admin_session";
const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours, enforced regardless of cookie lifetime

const MAX_ATTEMPTS = 5;
const BASE_LOCKOUT_MS = 60 * 1000; // 1 minute
const MAX_LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

type AttemptRecord = {
  failures: number;
  lockedUntil: number;
  lockLevel: number;
};

// In-memory brute-force tracker, keyed by client IP. Resets on process
// restart and isn't shared across instances — acceptable for a single-node
// internal tool; not a substitute for a real rate limiter at scale.
const attempts = new Map<string, AttemptRecord>();

function getPassword(): string {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    throw new Error("ADMIN_PASSWORD is not configured");
  }
  return password;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function sign(payload: string): string {
  return createHmac("sha256", getPassword()).update(payload).digest("hex");
}

export function verifyAdminPassword(password: string): boolean {
  return safeEqual(password, getPassword());
}

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number };

export function checkRateLimit(key: string): RateLimitResult {
  const record = attempts.get(key);
  if (!record) return { allowed: true };

  const remaining = record.lockedUntil - Date.now();
  if (remaining > 0) {
    return { allowed: false, retryAfterSeconds: Math.ceil(remaining / 1000) };
  }

  return { allowed: true };
}

export function registerFailedAttempt(key: string): RateLimitResult {
  const record = attempts.get(key) ?? {
    failures: 0,
    lockedUntil: 0,
    lockLevel: 0,
  };
  record.failures += 1;

  if (record.failures >= MAX_ATTEMPTS) {
    const lockoutMs = Math.min(
      BASE_LOCKOUT_MS * 2 ** record.lockLevel,
      MAX_LOCKOUT_MS,
    );
    record.lockedUntil = Date.now() + lockoutMs;
    record.lockLevel += 1;
    record.failures = 0;
    attempts.set(key, record);
    return { allowed: false, retryAfterSeconds: Math.ceil(lockoutMs / 1000) };
  }

  attempts.set(key, record);
  return { allowed: true };
}

export function registerSuccess(key: string): void {
  attempts.delete(key);
}

export async function createAdminSession(): Promise<void> {
  const expires = Date.now() + SESSION_TTL_MS;
  const payload = String(expires);
  const value = `${payload}.${sign(payload)}`;

  const store = await cookies();
  store.set(SESSION_COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    // No maxAge/expires set: the browser drops this when its session ends.
    // The signed expiry embedded in the value enforces the 2-hour cap
    // regardless of how long the browser stays open.
  });
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  if (!raw) return false;

  const separatorIndex = raw.lastIndexOf(".");
  if (separatorIndex === -1) return false;

  const payload = raw.slice(0, separatorIndex);
  const signature = raw.slice(separatorIndex + 1);
  if (!safeEqual(sign(payload), signature)) return false;

  const expires = Number(payload);
  if (!Number.isFinite(expires) || Date.now() > expires) return false;

  return true;
}

export async function clearAdminSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
