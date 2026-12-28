import { defineConfig } from "drizzle-kit";

// Hanya untuk `drizzle-kit generate` (schema -> file SQL di ./drizzle).
// Migrasi diterapkan via wrangler: `wrangler d1 migrations apply DB --local`
// (lokasi SQL di-wire lewat migrations_dir di apps/api/wrangler.jsonc).
export default defineConfig({
  dialect: "sqlite",
  schema: "./src/schema.ts",
  out: "./drizzle",
});
