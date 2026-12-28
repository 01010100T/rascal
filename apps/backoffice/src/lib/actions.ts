"use server";

import type { BookingDTO, LoginResponseDTO } from "@rascal/shared";
import {
  createArtistSchema,
  createPortfolioItemSchema,
  createServiceSchema,
  loginSchema,
  updateBookingStatusSchema,
} from "@rascal/shared";
import { createLogger } from "@rascal/shared/logger";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiFetch, apiLogin } from "./api";
import { SESSION_COOKIE } from "./auth";

// Catatan: app ini tidak menyentuh database langsung — semua data lewat REST
// API (apps/api) dengan token Bearer dari cookie sesi. Token diterbitkan API
// dan diverifikasi lokal via HMAC secret bersama (AUTH_SECRET dari root .env).
// revalidatePath hanya berlaku di dalam app ini; landing page web di-render
// per-request (force-dynamic) sehingga selalu membaca data terbaru via API.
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

  let result: LoginResponseDTO;
  try {
    result = await apiLogin(parsed.data.email, parsed.data.password);
  } catch (err) {
    logger.warn(
      { email: parsed.data.email, err: String(err) },
      "login backoffice gagal"
    );
    redirect("/login?error=1");
  }

  logger.info(
    { userId: result.user.id, email: result.user.email },
    "login backoffice berhasil"
  );
  const store = await cookies();
  store.set(SESSION_COOKIE, result.token, {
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

  try {
    await apiFetch<BookingDTO>(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      body: JSON.stringify(parsed.data),
    });
  } catch {
    redirect("/bookings?error=1");
  }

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

  try {
    await apiFetch("/api/admin/artists", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch {
    redirect("/artists?error=1");
  }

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

  try {
    await apiFetch("/api/admin/services", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch {
    redirect("/services?error=1");
  }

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
    featured: formData.get("featured") === "on",
  });
  if (!parsed.success) {
    redirect("/portfolio?error=1");
  }

  try {
    await apiFetch("/api/admin/portfolio", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch {
    redirect("/portfolio?error=1");
  }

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

  try {
    await apiFetch(`/api/admin/testimonials/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ approved }),
    });
  } catch {
    redirect("/testimonials?error=1");
  }

  revalidatePath("/testimonials");
  revalidatePath("/");
  redirect("/testimonials");
}

export async function deleteTestimonialAction(id: number): Promise<void> {
  try {
    await apiFetch<{ ok: boolean }>(`/api/admin/testimonials/${id}`, {
      method: "DELETE",
    });
  } catch {
    redirect("/testimonials?error=1");
  }

  revalidatePath("/testimonials");
  revalidatePath("/");
  redirect("/testimonials");
}
