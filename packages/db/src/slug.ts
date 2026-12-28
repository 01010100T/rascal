import { slugify } from "@rascal/shared";
import { eq } from "drizzle-orm";
import { db } from "./client";
import { artists, services } from "./schema";

/** Buat slug unik untuk artist berdasarkan nama (tambah sufiks -2, -3, dst). */
export function uniqueArtistSlug(name: string): string {
  const base = slugify(name) || "artist";
  let slug = base;
  let n = 2;
  while (
    db
      .select({ id: artists.id })
      .from(artists)
      .where(eq(artists.slug, slug))
      .get()
  ) {
    slug = `${base}-${n}`;
    n += 1;
  }
  return slug;
}

/** Buat slug unik untuk layanan berdasarkan nama (tambah sufiks -2, -3, dst). */
export function uniqueServiceSlug(name: string): string {
  const base = slugify(name) || "layanan";
  let slug = base;
  let n = 2;
  while (
    db
      .select({ id: services.id })
      .from(services)
      .where(eq(services.slug, slug))
      .get()
  ) {
    slug = `${base}-${n}`;
    n += 1;
  }
  return slug;
}
