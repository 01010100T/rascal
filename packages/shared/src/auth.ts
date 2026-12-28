/**
 * Helper autentikasi backoffice (hash password + token HMAC).
 *
 * Di-import lewat subpath "@rascal/shared/auth" — JANGAN re-export dari
 * index.ts agar modul node:crypto tidak pernah tertarik ke bundle client.
 */
import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

const TOKEN_TTL_SECONDS = 60 * 60 * 12; // 12 jam

export interface TokenPayload {
  email: string;
  role: string;
  sub: number;
}

function secret(): string {
  return process.env.AUTH_SECRET ?? "rascal-dev-secret";
}

/** Hash password dengan scrypt. Format simpanan: "<salt-hex>:<hash-hex>". */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!(salt && hash)) {
    return false;
  }
  const candidate = scryptSync(password, salt, 64);
  const known = Buffer.from(hash, "hex");
  return candidate.length === known.length && timingSafeEqual(candidate, known);
}

/** Buat token sesi berbentuk "<base64url-payload>.<base64url-hmac>". */
export function signToken(payload: TokenPayload): string {
  const body = Buffer.from(
    JSON.stringify({
      ...payload,
      exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
    })
  ).toString("base64url");
  const signature = createHmac("sha256", secret())
    .update(body)
    .digest("base64url");
  return `${body}.${signature}`;
}

/** Verifikasi token sesi; mengembalikan null jika tidak valid/kedaluwarsa. */
export function verifyToken(token: string): TokenPayload | null {
  const [body, signature] = token.split(".");
  if (!(body && signature)) {
    return null;
  }

  const expected = createHmac("sha256", secret())
    .update(body)
    .digest("base64url");
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString()) as {
      sub?: number;
      email?: string;
      role?: string;
      exp?: number;
    };
    if (
      typeof data.sub !== "number" ||
      typeof data.email !== "string" ||
      typeof data.role !== "string" ||
      typeof data.exp !== "number" ||
      data.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return { sub: data.sub, email: data.email, role: data.role };
  } catch {
    return null;
  }
}
