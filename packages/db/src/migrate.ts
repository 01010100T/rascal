import path from "node:path";
import { fileURLToPath } from "node:url";
import { createLogger } from "@rascal/shared/logger";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { db, dbPath, sqlite } from "./client";

const logger = createLogger("db");
const here = path.dirname(fileURLToPath(import.meta.url));

migrate(db, { migrationsFolder: path.resolve(here, "../drizzle") });
sqlite.close();

logger.info({ dbPath }, "migrasi selesai");
