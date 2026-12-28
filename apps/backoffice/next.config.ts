import path from "node:path";
import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";

// Next hanya memuat .env dari direktori app (apps/backoffice). Muat juga .env
// dari root monorepo agar AUTH_SECRET dsb. bisa dipakai bersama oleh semua app.
// Variabel yang sudah ada di environment tidak ditimpa.
loadEnvConfig(path.resolve(process.cwd(), "../.."));

const nextConfig: NextConfig = {
  // Package internal di-consume sebagai source TypeScript langsung.
  transpilePackages: ["@rascal/shared", "@rascal/db"],
  // Modul native & package Node tidak boleh di-bundle; di-require apa adanya
  // saat runtime (pino menulis langsung ke stdout via sonic-boom).
  serverExternalPackages: ["better-sqlite3", "pino"],
};

export default nextConfig;
