import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

/**
 * Resolusi path database:
 * 1. Env DATABASE_URL (dipakai apa adanya).
 * 2. Root monorepo — direktori terdekat ke atas dari cwd yang punya
 *    pnpm-workspace.yaml — lalu <root>/data/rascal.db.
 * 3. Fallback relatif terhadap file ini (packages/db/src -> root).
 */
function resolveDbPath(): string {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }

  let dir = process.cwd();
  for (let i = 0; i < 10; i += 1) {
    if (fs.existsSync(path.join(dir, "pnpm-workspace.yaml"))) {
      return path.join(dir, "data", "rascal.db");
    }
    const parent = path.dirname(dir);
    if (parent === dir) {
      break;
    }
    dir = parent;
  }

  return path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../../data/rascal.db"
  );
}

const dbPath = resolveDbPath();
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const sqlite = new Database(dbPath);
// WAL: reader tidak memblokir writer; NORMAL: tahan lebih baik vs FULL
// dengan tetap aman dari korupsi (cukup untuk aplikasi lokal ini).
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("synchronous = NORMAL");
// Aktifkan foreign key enforcement (SQLite default: OFF).
sqlite.pragma("foreign_keys = ON");

export const db = drizzle(sqlite, { schema });

export { dbPath };
