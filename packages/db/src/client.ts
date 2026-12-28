import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

/**
 * Client D1 tunggal — satu-satunya client database di monorepo ini,
 * dipakai hanya oleh apps/api (Cloudflare Worker).
 *
 * Binding D1Database datang dari environment Worker (c.env.DB);
 * saat dev lokal diemulasi miniflare via `wrangler dev`.
 * Semua query D1 bersifat async — selalu di-await di call site.
 */
export function createDb(d1: D1Database) {
  return drizzle(d1, { schema });
}

export type Db = ReturnType<typeof createDb>;
