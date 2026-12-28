import path from "node:path";
import { defineConfig } from "drizzle-kit";

// Script dijalankan dari direktori packages/db (via pnpm --filter),
// jadi ../../data/rascal.db menunjuk ke <root-repo>/data/rascal.db.
const dbUrl =
  process.env.DATABASE_URL ??
  path.resolve(process.cwd(), "../../data/rascal.db");

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: dbUrl,
  },
});
