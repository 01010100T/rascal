import { createLogger } from "@rascal/shared/logger";
import { createMiddleware } from "hono/factory";

const logger = createLogger("api");

/** Log setiap request: method, path, status, dan durasi (ms). */
export const requestLogger = createMiddleware(async (c, next) => {
  const start = Date.now();
  await next();
  logger.info(
    {
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      durationMs: Date.now() - start,
    },
    "request"
  );
});

/** Log percobaan akses admin yang tidak terautentikasi. */
export function logUnauthorized(path: string): void {
  logger.warn({ path }, "akses admin ditolak: token tidak valid");
}

export { logger };
