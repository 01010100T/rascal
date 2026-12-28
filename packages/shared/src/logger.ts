/**
 * Logger bersama berbasis pino (output JSON terstruktur ke stdout).
 *
 * Di-import lewat subpath "@rascal/shared/logger" — JANGAN re-export dari
 * index.ts agar pino tidak pernah tertarik ke bundle client.
 *
 * Level dikontrol via env LOG_LEVEL (default: "info").
 */
import type { Logger } from "pino";
import { pino } from "pino";

const root = pino({
  level: process.env.LOG_LEVEL ?? "info",
  timestamp: pino.stdTimeFunctions.isoTime,
  serializers: {
    err: pino.stdSerializers.err,
  },
});

/**
 * Buat child logger dengan binding `service` — setiap baris log membawa
 * field `service` (mis. "api", "web", "db") sehingga mudah difilter.
 */
export function createLogger(service: string): Logger {
  return root.child({ service });
}

export type { Logger } from "pino";
