import type { TokenPayload } from "@rascal/shared/auth";
import { verifyToken } from "@rascal/shared/auth";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "rascal_session";

/** Ambil sesi dari cookie; null jika tidak ada/tidak valid/kedaluwarsa. */
export async function getSession(): Promise<TokenPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }
  return verifyToken(token);
}
