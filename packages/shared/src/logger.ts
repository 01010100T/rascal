/**
 * Logger bersama — output JSON terstruktur dengan field `service`.
 *
 * Runtime-adaptive:
 * - Node (dev lokal apps/web & apps/backoffice): memakai pino.
 * - Cloudflare Workers (apps/api, dan app Next saat di-deploy): pino menulis
 *   via stream Node (sonic-boom) yang TIDAK tertangkap Worker logs, jadi di
 *   sana log di-emit via console (yang ditangkap sistem logging Workers).
 *   Format baris JSON tetap sama di kedua runtime.
 *
 * Di-import lewat subpath "@rascal/shared/logger" — JANGAN re-export dari
 * index.ts agar pino tidak pernah tertarik ke bundle client.
 *
 * Level dikontrol via env LOG_LEVEL (default: "info").
 */
import { pino } from "pino";

export interface AppLogger {
  error: (fields: Record<string, unknown>, msg: string) => void;
  info: (fields: Record<string, unknown>, msg: string) => void;
  warn: (fields: Record<string, unknown>, msg: string) => void;
}

const LEVELS = { debug: 20, info: 30, warn: 40, error: 50 } as const;
type Level = keyof typeof LEVELS;

const configuredLevel = (process.env.LOG_LEVEL ?? "info") as Level;
const threshold = LEVELS[configuredLevel] ?? LEVELS.info;

// workerd menyetel navigator.userAgent = "Cloudflare-Workers".
// Dibaca lewat cast record agar aman di program TS mana pun (Node maupun
// Workers) tanpa bergantung pada deklarasi global navigator.
const globalRecord = globalThis as unknown as Record<string, unknown>;
const navigatorRecord = globalRecord.navigator as
  | Record<string, unknown>
  | undefined;
const isWorkers = navigatorRecord?.userAgent === "Cloudflare-Workers";

// Aman di-instansiasi juga di workerd (terverifikasi boot OK), tapi outputnya
// tidak dipakai di sana — lihat emitWorkers di bawah.
const root = pino({
  level: process.env.LOG_LEVEL ?? "info",
  timestamp: pino.stdTimeFunctions.isoTime,
  serializers: {
    err: pino.stdSerializers.err,
  },
});

function emitWorkers(
  level: Level,
  service: string,
  fields: Record<string, unknown>,
  msg: string
): void {
  if (LEVELS[level] < threshold) {
    return;
  }
  const serialized: Record<string, unknown> = { ...fields };
  if (serialized.err instanceof Error) {
    serialized.err = {
      message: serialized.err.message,
      stack: serialized.err.stack,
    };
  }
  const line = JSON.stringify({
    level: LEVELS[level],
    time: new Date().toISOString(),
    service,
    ...serialized,
    msg,
  });
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}

/**
 * Buat logger dengan binding `service` — setiap baris log membawa field
 * `service` (mis. "api", "web", "backoffice", "db") sehingga mudah difilter.
 */
export function createLogger(service: string): AppLogger {
  if (isWorkers) {
    return {
      info: (fields, msg) => emitWorkers("info", service, fields, msg),
      warn: (fields, msg) => emitWorkers("warn", service, fields, msg),
      error: (fields, msg) => emitWorkers("error", service, fields, msg),
    };
  }
  const child = root.child({ service });
  return {
    info: (fields, msg) => child.info(fields, msg),
    warn: (fields, msg) => child.warn(fields, msg),
    error: (fields, msg) => child.error(fields, msg),
  };
}
