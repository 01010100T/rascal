"use server";

import { bookings, db } from "@rascal/db";
import { createBookingSchema } from "@rascal/shared";
import { createLogger } from "@rascal/shared/logger";

// Catatan: backoffice kini app terpisah (apps/backoffice) — revalidatePath di
// app ini tidak dapat meng-invalidasi halaman app lain. Halaman backoffice
// di-render dinamis (membaca cookie sesi) sehingga selalu menampilkan data
// terbaru dari database tanpa invalidasi lintas app.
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
  const { data } = parsed;

  const created = db
    .insert(bookings)
    .values({
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      artistId: data.artistId ?? null,
      serviceId: data.serviceId ?? null,
      preferredDate: data.preferredDate ?? null,
      idea: data.idea,
    })
    .returning()
    .get();

  logger.info({ bookingId: created.id }, "booking baru masuk");
  return { ok: true };
}
