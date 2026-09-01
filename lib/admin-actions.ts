"use server";

import { headers } from "next/headers";

import {
  checkRateLimit,
  clearAdminSession,
  createAdminSession,
  registerFailedAttempt,
  registerSuccess,
  verifyAdminPassword,
} from "@/lib/admin-auth";

export type AdminLoginResult =
  | { ok: true }
  | { ok: false; error: "invalid" }
  | { ok: false; error: "locked"; retryAfterSeconds: number };

async function getClientKey(): Promise<string> {
  const store = await headers();
  const forwardedFor = store.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();
  return store.get("x-real-ip") ?? "unknown";
}

export async function adminLogin(password: string): Promise<AdminLoginResult> {
  const key = await getClientKey();

  const limit = checkRateLimit(key);
  if (!limit.allowed) {
    return { ok: false, error: "locked", retryAfterSeconds: limit.retryAfterSeconds };
  }

  if (!verifyAdminPassword(password)) {
    const result = registerFailedAttempt(key);
    if (!result.allowed) {
      return {
        ok: false,
        error: "locked",
        retryAfterSeconds: result.retryAfterSeconds,
      };
    }
    return { ok: false, error: "invalid" };
  }

  registerSuccess(key);
  await createAdminSession();
  return { ok: true };
}

export async function adminLogout(): Promise<void> {
  await clearAdminSession();
}
