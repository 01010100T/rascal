import {
  adminUsers,
  artists,
  bookings,
  db,
  portfolioItems,
  services,
  testimonials,
  uniqueArtistSlug,
  uniqueServiceSlug,
} from "@rascal/db";
import {
  createArtistSchema,
  createBookingSchema,
  createPortfolioItemSchema,
  createServiceSchema,
  createTestimonialSchema,
  loginSchema,
  updateBookingStatusSchema,
  updateTestimonialSchema,
} from "@rascal/shared";
import { signToken, verifyPassword } from "@rascal/shared/auth";
import type { SQL } from "drizzle-orm";
import { and, count, desc, eq } from "drizzle-orm";
import type { Context } from "hono";
import { Hono } from "hono";
import { cors } from "hono/cors";
import type { z } from "zod";
import type { AppVariables } from "./auth";
import { requireAdmin } from "./auth";
import { logger, requestLogger } from "./logging";

const app = new Hono<{ Variables: AppVariables }>();

app.use(
  "*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
  })
);

app.use("*", requestLogger);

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

function numericId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// ---------------------------------------------------------------------------
// Publik
// ---------------------------------------------------------------------------

app.get("/health", (c) => c.json({ ok: true, service: "rascal-api" }));

app.get("/api/artists", (c) => {
  const rows = db
    .select()
    .from(artists)
    .where(eq(artists.active, true))
    .orderBy(artists.name)
    .all();
  return c.json(rows);
});

app.get("/api/artists/:slug", (c) => {
  const artist = db
    .select()
    .from(artists)
    .where(eq(artists.slug, c.req.param("slug")))
    .get();
  if (!artist) {
    return c.json({ error: "Artist tidak ditemukan" }, 404);
  }

  const works = db
    .select()
    .from(portfolioItems)
    .where(eq(portfolioItems.artistId, artist.id))
    .orderBy(desc(portfolioItems.id))
    .all();
  return c.json({ ...artist, portfolioItems: works });
});

app.get("/api/services", (c) => {
  const rows = db
    .select()
    .from(services)
    .where(eq(services.active, true))
    .orderBy(services.priceMin)
    .all();
  return c.json(rows);
});

app.get("/api/portfolio", (c) => {
  const conditions: SQL[] = [];
  const featured = c.req.query("featured");
  if (featured === "1" || featured === "true") {
    conditions.push(eq(portfolioItems.featured, true));
  }
  const artistId = Number(c.req.query("artistId"));
  if (Number.isInteger(artistId) && artistId > 0) {
    conditions.push(eq(portfolioItems.artistId, artistId));
  }
  const rows = db
    .select()
    .from(portfolioItems)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(portfolioItems.id))
    .all();
  return c.json(rows);
});

app.get("/api/testimonials", (c) => {
  const rows = db
    .select()
    .from(testimonials)
    .where(eq(testimonials.approved, true))
    .orderBy(desc(testimonials.id))
    .all();
  return c.json(rows);
});

app.post("/api/bookings", async (c) => {
  const result = await body(c, createBookingSchema);
  if (result instanceof Response) {
    return result;
  }

  const created = db
    .insert(bookings)
    .values({
      customerName: result.customerName,
      customerEmail: result.customerEmail,
      customerPhone: result.customerPhone,
      artistId: result.artistId ?? null,
      serviceId: result.serviceId ?? null,
      preferredDate: result.preferredDate ?? null,
      idea: result.idea,
    })
    .returning()
    .get();
  return c.json(created, 201);
});

app.post("/api/testimonials", async (c) => {
  const result = await body(c, createTestimonialSchema);
  if (result instanceof Response) {
    return result;
  }

  const created = db
    .insert(testimonials)
    .values({
      clientName: result.clientName,
      content: result.content,
      rating: result.rating,
      // Testimoni publik selalu masuk sebagai belum dimoderasi.
      approved: false,
    })
    .returning()
    .get();
  return c.json(created, 201);
});

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

app.post("/api/auth/login", async (c) => {
  const result = await body(c, loginSchema);
  if (result instanceof Response) {
    return result;
  }

  const user = db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, result.email))
    .get();
  if (!(user && verifyPassword(result.password, user.passwordHash))) {
    logger.warn({ email: result.email }, "login gagal");
    return c.json({ error: "Email atau password salah" }, 401);
  }

  const token = signToken({ sub: user.id, email: user.email, role: user.role });
  logger.info({ userId: user.id, email: user.email }, "login berhasil");
  return c.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

// ---------------------------------------------------------------------------
// Admin (wajib Bearer token)
// ---------------------------------------------------------------------------

app.use("/api/admin/*", requireAdmin);

app.get("/api/admin/overview", (c) => {
  const total = (
    table:
      | typeof bookings
      | typeof artists
      | typeof services
      | typeof portfolioItems
      | typeof testimonials
  ) => db.select({ value: count() }).from(table).get()?.value ?? 0;

  const byStatus = db
    .select({ status: bookings.status, value: count() })
    .from(bookings)
    .groupBy(bookings.status)
    .all();

  return c.json({
    bookings: total(bookings),
    artists: total(artists),
    services: total(services),
    portfolioItems: total(portfolioItems),
    testimonials: total(testimonials),
    pendingTestimonials:
      db
        .select({ value: count() })
        .from(testimonials)
        .where(eq(testimonials.approved, false))
        .get()?.value ?? 0,
    bookingsByStatus: Object.fromEntries(
      byStatus.map((row) => [row.status, row.value])
    ),
  });
});

app.get("/api/admin/bookings", (c) => {
  const rows = db
    .select({
      booking: bookings,
      artistName: artists.name,
      serviceName: services.name,
    })
    .from(bookings)
    .leftJoin(artists, eq(bookings.artistId, artists.id))
    .leftJoin(services, eq(bookings.serviceId, services.id))
    .orderBy(desc(bookings.id))
    .all();
  return c.json(rows);
});

app.patch("/api/admin/bookings/:id", async (c) => {
  const id = numericId(c.req.param("id"));
  if (!id) {
    return c.json({ error: "ID tidak valid" }, 400);
  }

  const result = await body(c, updateBookingStatusSchema);
  if (result instanceof Response) {
    return result;
  }

  const updated = db
    .update(bookings)
    .set({ status: result.status, updatedAt: new Date() })
    .where(eq(bookings.id, id))
    .returning()
    .get();
  if (!updated) {
    return c.json({ error: "Booking tidak ditemukan" }, 404);
  }
  return c.json(updated);
});

app.get("/api/admin/artists", (c) => {
  const rows = db.select().from(artists).orderBy(artists.name).all();
  return c.json(rows);
});

app.post("/api/admin/artists", async (c) => {
  const result = await body(c, createArtistSchema);
  if (result instanceof Response) {
    return result;
  }

  const created = db
    .insert(artists)
    .values({
      name: result.name,
      slug: uniqueArtistSlug(result.name),
      specialty: result.specialty,
      bio: result.bio,
      instagram: result.instagram ?? null,
      avatarUrl: result.avatarUrl ?? null,
    })
    .returning()
    .get();
  return c.json(created, 201);
});

app.get("/api/admin/services", (c) => {
  const rows = db.select().from(services).orderBy(services.priceMin).all();
  return c.json(rows);
});

app.post("/api/admin/services", async (c) => {
  const result = await body(c, createServiceSchema);
  if (result instanceof Response) {
    return result;
  }

  const created = db
    .insert(services)
    .values({
      name: result.name,
      slug: uniqueServiceSlug(result.name),
      description: result.description,
      priceMin: result.priceMin,
      priceMax: result.priceMax,
      durationMinutes: result.durationMinutes ?? null,
    })
    .returning()
    .get();
  return c.json(created, 201);
});

app.get("/api/admin/portfolio", (c) => {
  const rows = db
    .select({
      item: portfolioItems,
      artistName: artists.name,
    })
    .from(portfolioItems)
    .leftJoin(artists, eq(portfolioItems.artistId, artists.id))
    .orderBy(desc(portfolioItems.id))
    .all();
  return c.json(rows);
});

app.post("/api/admin/portfolio", async (c) => {
  const result = await body(c, createPortfolioItemSchema);
  if (result instanceof Response) {
    return result;
  }

  const artist = db
    .select({ id: artists.id })
    .from(artists)
    .where(eq(artists.id, result.artistId))
    .get();
  if (!artist) {
    return c.json({ error: "Artist tidak ditemukan" }, 400);
  }

  const created = db
    .insert(portfolioItems)
    .values({
      artistId: result.artistId,
      title: result.title,
      description: result.description,
      imageUrl: result.imageUrl ?? null,
      style: result.style,
    })
    .returning()
    .get();
  return c.json(created, 201);
});

app.get("/api/admin/testimonials", (c) => {
  const rows = db
    .select()
    .from(testimonials)
    .orderBy(desc(testimonials.id))
    .all();
  return c.json(rows);
});

app.patch("/api/admin/testimonials/:id", async (c) => {
  const id = numericId(c.req.param("id"));
  if (!id) {
    return c.json({ error: "ID tidak valid" }, 400);
  }

  const result = await body(c, updateTestimonialSchema);
  if (result instanceof Response) {
    return result;
  }

  const updated = db
    .update(testimonials)
    .set({ approved: result.approved, updatedAt: new Date() })
    .where(eq(testimonials.id, id))
    .returning()
    .get();
  if (!updated) {
    return c.json({ error: "Testimoni tidak ditemukan" }, 404);
  }
  return c.json(updated);
});

app.delete("/api/admin/testimonials/:id", (c) => {
  const id = numericId(c.req.param("id"));
  if (!id) {
    return c.json({ error: "ID tidak valid" }, 400);
  }

  const deleted = db
    .delete(testimonials)
    .where(eq(testimonials.id, id))
    .returning()
    .get();
  if (!deleted) {
    return c.json({ error: "Testimoni tidak ditemukan" }, 404);
  }
  return c.json({ ok: true });
});

// ---------------------------------------------------------------------------
// Fallback
// ---------------------------------------------------------------------------

app.notFound((c) => c.json({ error: "Endpoint tidak ditemukan" }, 404));

app.onError((err, c) => {
  logger.error({ err }, "unhandled error");
  return c.json({ error: "Terjadi kesalahan internal" }, 500);
});

export { app };
