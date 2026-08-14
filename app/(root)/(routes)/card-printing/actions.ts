"use server";

import bcrypt from "bcryptjs";

export async function verifyApplicationPin(
  pinHash: string,
  pin: string,
): Promise<boolean> {
  if (!/^\d{6}$/.test(pin)) {
    return false;
  }

  try {
    return await bcrypt.compare(pin, pinHash);
  } catch {
    return false;
  }
}
