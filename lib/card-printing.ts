import "server-only";

import { createHmac, timingSafeEqual } from "crypto";

export interface PrintApplication {
  id: string;
  parent_name: string;
  parent_email: string;
  parent_phone: string;
  parent_relationship: string;
  student_first_name: string;
  student_last_name: string;
  student_dob: string;
  school_name: string;
  pass_order_number: string;
  bus_route: string;
  student_photo: string;
  pin_hash: string;
  created_at: string;
}

function base64UrlDecode(input: string): string {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(
    base64.length + ((4 - (base64.length % 4)) % 4),
    "=",
  );
  return Buffer.from(padded, "base64").toString("utf8");
}

function getSecret(): string {
  const secret = process.env.ZANDS_PRINT_APPLICATION_SECRET;
  if (!secret) {
    throw new Error("ZANDS_PRINT_APPLICATION_SECRET is not configured");
  }
  return secret;
}

function verifySignature(data: string, signature: string): boolean {
  const expected = createHmac("sha256", getSecret()).update(data).digest("hex");

  const expectedBuffer = Buffer.from(expected, "utf8");
  const actualBuffer = Buffer.from(signature, "utf8");

  if (expectedBuffer.length !== actualBuffer.length) {
    return false;
  }

  return timingSafeEqual(expectedBuffer, actualBuffer);
}

export type DecodeResult =
  | { ok: true; application: PrintApplication }
  | { ok: false; error: "missing" | "invalid_signature" | "malformed" };

export function decodePrintApplication(
  data: string | undefined,
  signature: string | undefined,
): DecodeResult {
  if (!data || !signature) {
    return { ok: false, error: "missing" };
  }

  if (!verifySignature(data, signature)) {
    return { ok: false, error: "invalid_signature" };
  }

  try {
    const json = base64UrlDecode(data);
    const application = JSON.parse(json) as PrintApplication;
    return { ok: true, application };
  } catch {
    return { ok: false, error: "malformed" };
  }
}
