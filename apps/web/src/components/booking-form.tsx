"use client";

import { createBookingSchema } from "@rascal/shared";
import { useState, useTransition } from "react";
import { createBookingAction } from "@/lib/actions";

interface Option {
  id: number;
  name: string;
}

const inputClass =
  "w-full rounded-md border border-white/10 bg-coal px-4 py-3 text-sm text-bone placeholder:text-bone/40 outline-none focus:border-ember";

export function BookingForm({
  artists,
  services,
}: {
  artists: Option[];
  services: Option[];
}) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const parsed = createBookingSchema.safeParse({
      customerName: data.get("customerName"),
      customerEmail: data.get("customerEmail"),
      customerPhone: data.get("customerPhone"),
      artistId: data.get("artistId"),
      serviceId: data.get("serviceId"),
      preferredDate: data.get("preferredDate"),
      idea: data.get("idea"),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Periksa kembali isian Anda");
      return;
    }

    setError(null);
    startTransition(async () => {
      const result = await createBookingAction(parsed.data);
      if (result.ok) {
        setSuccess(true);
        form.reset();
      } else {
        setError(result.error ?? "Gagal mengirim booking");
      }
    });
  }

  if (success) {
    return (
      <div className="border-ember/40 bg-coal rounded-lg border p-8 text-center">
        <p className="font-display text-ember text-3xl tracking-wide">
          Permintaan terkirim!
        </p>
        <p className="text-bone/70 mt-3 text-sm">
          Terima kasih. Tim kami akan menghubungi Anda via email/telepon untuk
          mengonfirmasi jadwal sesi.
        </p>
        <button
          className="hover:border-ember hover:text-ember mt-6 rounded-md border border-white/15 px-5 py-2 text-sm transition"
          onClick={() => setSuccess(false)}
          type="button"
        >
          Kirim permintaan lain
        </button>
      </div>
    );
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <input
          autoComplete="name"
          className={inputClass}
          name="customerName"
          placeholder="Nama lengkap"
        />
        <input
          autoComplete="email"
          className={inputClass}
          name="customerEmail"
          placeholder="Email"
          type="email"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <input
          autoComplete="tel"
          className={inputClass}
          name="customerPhone"
          placeholder="Nomor WhatsApp"
          type="tel"
        />
        <input
          aria-label="Tanggal preferensi"
          className={inputClass}
          name="preferredDate"
          type="date"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <select className={inputClass} defaultValue="" name="artistId">
          <option value="">Artist — tanpa preferensi</option>
          {artists.map((artist) => (
            <option key={artist.id} value={artist.id}>
              {artist.name}
            </option>
          ))}
        </select>
        <select className={inputClass} defaultValue="" name="serviceId">
          <option value="">Layanan — belum tahu</option>
          {services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name}
            </option>
          ))}
        </select>
      </div>
      <textarea
        className={`${inputClass} min-h-32 resize-y`}
        name="idea"
        placeholder="Ceritakan ide tattoo Anda: ukuran, posisi di tubuh, referensi gaya..."
      />

      {error ? <p className="text-ember text-sm">{error}</p> : null}

      <button
        className="bg-blood hover:bg-ember w-full rounded-md px-6 py-3 font-semibold tracking-widest uppercase transition disabled:opacity-50"
        disabled={pending}
        type="submit"
      >
        {pending ? "Mengirim..." : "Kirim Permintaan Booking"}
      </button>
    </form>
  );
}
