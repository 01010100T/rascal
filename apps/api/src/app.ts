import { adminUsers, createDb } from "@rascal/db";
import { loginSchema } from "@rascal/shared";
import { signToken, verifyPassword } from "@rascal/shared/auth";
import { eq } from "drizzle-orm";
import type { Context } from "hono";
import { Hono } from "hono";
import { cors } from "hono/cors";
import type { z } from "zod";
import type { AppVariables } from "./auth";
import { requireAdmin } from "./auth";
import { logger, requestLogger } from "./logging";

export interface Bindings {
  DB: D1Database;
  R2: R2Bucket;
}

const app = new Hono<{ Bindings: Bindings; Variables: AppVariables }>();

app.use(
  "*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
  })
);

app.use("*", requestLogger);

// Client D1 dibuat per request dari binding environment Worker.
// Lokal, binding ini diemulasi miniflare via `wrangler dev`.
app.use("*", async (c, next) => {
  c.set("db", createDb(c.env.DB));
  await next();
});

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

/** Parse + validasi body JSON dengan skema Zod bersama. */
async function body<T>(
  c: Context,
  schema: z.ZodType<T>
): Promise<T | Response> {
  let raw: unknown;
  try {
    raw = await c.req.json();
  } catch {
    return c.json({ error: "Body harus berupa JSON valid" }, 400);
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return c.json(
      {
        error: "Validasi gagal",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      400
    );
  }
  return parsed.data;
}

// ---------------------------------------------------------------------------
// Publik
// ---------------------------------------------------------------------------

app.get("/health", (c) => c.json({ ok: true, service: "rascal-api" }));

// Endpoint fitur (artists, services, portfolio, bookings, testimonials, dst.)
// ditambahkan bertahap sesuai perintah — belum ada saat ini.

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

app.post("/api/auth/login", async (c) => {
  const result = await body(c, loginSchema);
  if (result instanceof Response) {
    return result;
  }
  const db = c.get("db");

  const user = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, result.email))
    .get();
  if (!(user && verifyPassword(result.password, user.passwordHash))) {
    logger.warn({ email: result.email }, "login gagal");
    return c.json({ error: "Email atau password salah" }, 401);
  }

  const token = signToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });
  logger.info({ userId: user.id, email: user.email }, "login berhasil");
  return c.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

// ---------------------------------------------------------------------------
// Admin (wajib Bearer token)
// Middleware guard disiapkan di sini; endpoint admin menyusul bertahap.
// ---------------------------------------------------------------------------

app.use("/api/admin/*", requireAdmin);

// ---------------------------------------------------------------------------
// Fallback
// ---------------------------------------------------------------------------

app.notFound((c) => c.json({ error: "Endpoint tidak ditemukan" }, 404));

app.onError((err, c) => {
  logger.error({ err }, "unhandled error");
  return c.json({ error: "Terjadi kesalahan internal" }, 500);
});

export { app };
