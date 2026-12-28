"use server";

import { createBookingSchema } from "@rascal/shared";
import { createLogger } from "@rascal/shared/logger";
import { apiFetch } from "@/lib/api";

// Catatan: data kini lewat REST API (apps/api) — app ini tidak lagi menyentuh
// database langsung. API_URL di-set via env (default lokal http://localhost:8787,
// wrangler dev).
const logger = createLogger("web");

export async function createBookingAction(
  input: unknown
): Promise<{ ok: boolean; error?: string }> {
  const parsed = createBookingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data tidak valid",
    };
  }

  try {
    const created = await apiFetch<{ id: number }>("/api/bookings", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
    logger.info({ bookingId: created.id }, "booking baru masuk");
    return { ok: true };
  } catch (err) {
    logger.warn({ err: String(err) }, "booking gagal");
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Gagal mengirim booking",
    };
  }
}
