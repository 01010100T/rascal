import { slugify } from "@rascal/shared";
import type { Db } from "./client";
import { artists, services } from "./schema";

/** Cari slug yang belum dipakai dari kumpulan slug existing. */
function pickUniqueSlug(base: string, existing: Set<string>): string {
  if (!existing.has(base)) {
    return base;
  }
  let n = 2;
  while (existing.has(`${base}-${n}`)) {
    n += 1;
  }
  return `${base}-${n}`;
}

/** Buat slug unik untuk artist berdasarkan nama (tambah sufiks -2, -3, dst). */
export async function uniqueArtistSlug(db: Db, name: string): Promise<string> {
  const rows = await db.select({ slug: artists.slug }).from(artists).all();
  return pickUniqueSlug(
    slugify(name) || "artist",
    new Set(rows.map((row) => row.slug))
  );
}

/** Buat slug unik untuk layanan berdasarkan nama (tambah sufiks -2, -3, dst). */
export async function uniqueServiceSlug(db: Db, name: string): Promise<string> {
  const rows = await db.select({ slug: services.slug }).from(services).all();
  return pickUniqueSlug(
    slugify(name) || "layanan",
    new Set(rows.map((row) => row.slug))
  );
}
