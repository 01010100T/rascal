import type { Db } from "@rascal/db";
import type { TokenPayload } from "@rascal/shared/auth";
import { verifyToken } from "@rascal/shared/auth";
import { createMiddleware } from "hono/factory";
import { logUnauthorized } from "./logging";

export interface AppVariables {
  db: Db;
  user: TokenPayload;
}

/** Middleware: wajibkan header "Authorization: Bearer <token>" yang valid. */
export const requireAdmin = createMiddleware<{ Variables: AppVariables }>(
  async (c, next) => {
    const header = c.req.header("Authorization") ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    const user = token ? verifyToken(token) : null;
    if (!user) {
      logUnauthorized(c.req.path);
      return c.json({ error: "Tidak terautentikasi" }, 401);
    }
    c.set("user", user);
    await next();
  }
);
