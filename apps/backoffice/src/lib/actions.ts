"use server";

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
  createPortfolioItemSchema,
  createServiceSchema,
  loginSchema,
  updateBookingStatusSchema,
} from "@rascal/shared";
import { signToken, verifyPassword } from "@rascal/shared/auth";
import { createLogger } from "@rascal/shared/logger";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "./auth";

// Catatan: app ini terpisah dari apps/web (landing page). revalidatePath hanya
// berlaku di dalam app ini — landing page web di-render per-request
// (force-dynamic) sehingga selalu membaca data terbaru dari database tanpa
// perlu invalidasi lintas app.
const logger = createLogger("backoffice");

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function loginAction(formData: FormData): Promise<void> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    redirect("/login?error=1");
  }

  const user = db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, parsed.data.email))
    .get();
  if (!(user && verifyPassword(parsed.data.password, user.passwordHash))) {
    logger.warn({ email: parsed.data.email }, "login backoffice gagal");
    redirect("/login?error=1");
  }

  const token = signToken({ sub: user.id, email: user.email, role: user.role });
  logger.info(
    { userId: user.id, email: user.email },
    "login backoffice berhasil"
  );
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  redirect("/");
}

export async function logoutAction(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/login");
}

// ---------------------------------------------------------------------------
// Booking
// ---------------------------------------------------------------------------

export async function updateBookingStatusAction(
  id: number,
  formData: FormData
): Promise<void> {
  const parsed = updateBookingStatusSchema.safeParse({
    status: formData.get("status"),
  });
  if (!parsed.success) {
    redirect("/bookings?error=1");
  }

  db.update(bookings)
    .set({ status: parsed.data.status, updatedAt: new Date() })
    .where(eq(bookings.id, id))
    .run();

  revalidatePath("/bookings");
  revalidatePath("/");
  redirect("/bookings");
}

// ---------------------------------------------------------------------------
// Artist
// ---------------------------------------------------------------------------

export async function createArtistAction(formData: FormData): Promise<void> {
  const parsed = createArtistSchema.safeParse({
    name: formData.get("name"),
    specialty: formData.get("specialty"),
    bio: formData.get("bio"),
    instagram: formData.get("instagram"),
    avatarUrl: formData.get("avatarUrl"),
  });
  if (!parsed.success) {
    redirect("/artists?error=1");
  }

  db.insert(artists)
    .values({
      name: parsed.data.name,
      slug: uniqueArtistSlug(parsed.data.name),
      specialty: parsed.data.specialty,
      bio: parsed.data.bio,
      instagram: parsed.data.instagram ?? null,
      avatarUrl: parsed.data.avatarUrl ?? null,
    })
    .run();

  revalidatePath("/artists");
  revalidatePath("/");
  redirect("/artists");
}

// ---------------------------------------------------------------------------
// Layanan
// ---------------------------------------------------------------------------

export async function createServiceAction(formData: FormData): Promise<void> {
  const parsed = createServiceSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    priceMin: formData.get("priceMin"),
    priceMax: formData.get("priceMax"),
    durationMinutes: formData.get("durationMinutes"),
  });
  if (!parsed.success) {
    redirect("/services?error=1");
  }

  db.insert(services)
    .values({
      name: parsed.data.name,
      slug: uniqueServiceSlug(parsed.data.name),
      description: parsed.data.description,
      priceMin: parsed.data.priceMin,
      priceMax: parsed.data.priceMax,
      durationMinutes: parsed.data.durationMinutes ?? null,
    })
    .run();

  revalidatePath("/services");
  revalidatePath("/");
  redirect("/services");
}

// ---------------------------------------------------------------------------
// Portfolio
// ---------------------------------------------------------------------------

export async function createPortfolioItemAction(
  formData: FormData
): Promise<void> {
  const parsed = createPortfolioItemSchema.safeParse({
    artistId: formData.get("artistId"),
    title: formData.get("title"),
    description: formData.get("description"),
    imageUrl: formData.get("imageUrl"),
    style: formData.get("style"),
  });
  if (!parsed.success) {
    redirect("/portfolio?error=1");
  }

  db.insert(portfolioItems)
    .values({
      artistId: parsed.data.artistId,
      title: parsed.data.title,
      description: parsed.data.description,
      imageUrl: parsed.data.imageUrl ?? null,
      style: parsed.data.style,
      featured: formData.get("featured") === "on",
    })
    .run();

  revalidatePath("/portfolio");
  revalidatePath("/");
  redirect("/portfolio");
}

// ---------------------------------------------------------------------------
// Testimoni
// ---------------------------------------------------------------------------

export async function setTestimonialApprovalAction(
  id: number,
  formData: FormData
): Promise<void> {
  const approved = formData.get("approved") === "true";

  db.update(testimonials)
    .set({ approved, updatedAt: new Date() })
    .where(eq(testimonials.id, id))
    .run();

  revalidatePath("/testimonials");
  revalidatePath("/");
  redirect("/testimonials");
}

export async function deleteTestimonialAction(id: number): Promise<void> {
  db.delete(testimonials).where(eq(testimonials.id, id)).run();

  revalidatePath("/testimonials");
  revalidatePath("/");
  redirect("/testimonials");
}
