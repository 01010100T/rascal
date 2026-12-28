import { z } from "zod";

// ---------------------------------------------------------------------------
// Enum bersama (dipakai DB, REST API, dan form backoffice)
// ---------------------------------------------------------------------------

export const bookingStatuses = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
] as const;
export const bookingStatusSchema = z.enum(bookingStatuses);
export type BookingStatus = z.infer<typeof bookingStatusSchema>;

export const adminRoles = ["admin", "artist"] as const;
export const adminRoleSchema = z.enum(adminRoles);
export type AdminRole = z.infer<typeof adminRoleSchema>;

// ---------------------------------------------------------------------------
// Helper validasi
// ---------------------------------------------------------------------------

/** FormData mengirim string kosong untuk field opsional — anggap sebagai undefined. */
const emptyToUndefined = (value: unknown) =>
  value === "" || value === null ? undefined : value;

/** ID relasi opsional (boleh kosong dari form maupun JSON). */
const optionalIdSchema = z.preprocess(
  emptyToUndefined,
  z.coerce.number().int().positive().optional()
);

/** Ubah nama jadi slug URL-friendly. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/gu, "-")
    .replace(/^-+|-+$/gu, "");
}

// ---------------------------------------------------------------------------
// Auth (backoffice)
// ---------------------------------------------------------------------------

export const loginSchema = z.object({
  email: z.email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});
export type LoginInput = z.infer<typeof loginSchema>;

// ---------------------------------------------------------------------------
// Artists (tattoo artist)
// ---------------------------------------------------------------------------

export const createArtistSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  specialty: z.string().trim().max(100).default(""),
  bio: z.string().trim().max(2000).default(""),
  instagram: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(100).optional()
  ),
  avatarUrl: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(500).optional()
  ),
});
export type CreateArtistInput = z.infer<typeof createArtistSchema>;

// ---------------------------------------------------------------------------
// Services (layanan & harga)
// ---------------------------------------------------------------------------

export const createServiceSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  description: z.string().trim().max(2000).default(""),
  /** Harga dalam rupiah (bilangan bulat). */
  priceMin: z.coerce.number().int().min(0, "Harga minimal tidak boleh negatif"),
  priceMax: z.coerce
    .number()
    .int()
    .min(0, "Harga maksimal tidak boleh negatif"),
  durationMinutes: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().positive().optional()
  ),
});
export type CreateServiceInput = z.infer<typeof createServiceSchema>;

// ---------------------------------------------------------------------------
// Portfolio (galeri karya)
// ---------------------------------------------------------------------------

export const createPortfolioItemSchema = z.object({
  artistId: z.coerce.number().int().positive("Artist wajib dipilih"),
  title: z.string().trim().min(2, "Judul minimal 2 karakter").max(150),
  description: z.string().trim().max(2000).default(""),
  imageUrl: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(500).optional()
  ),
  style: z.string().trim().max(100).default(""),
  featured: z.boolean().default(false),
});
export type CreatePortfolioItemInput = z.infer<
  typeof createPortfolioItemSchema
>;

// ---------------------------------------------------------------------------
// Bookings (permintaan janji temu dari klien)
// ---------------------------------------------------------------------------

export const createBookingSchema = z.object({
  customerName: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  customerEmail: z.email("Format email tidak valid"),
  customerPhone: z.string().trim().min(6, "Nomor telepon tidak valid").max(30),
  artistId: optionalIdSchema,
  serviceId: optionalIdSchema,
  preferredDate: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/u, "Format tanggal harus YYYY-MM-DD")
      .optional()
  ),
  idea: z
    .string()
    .trim()
    .min(10, "Ceritakan ide tattoo minimal 10 karakter")
    .max(5000),
});
export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export const updateBookingStatusSchema = z.object({
  status: bookingStatusSchema,
});
export type UpdateBookingStatusInput = z.infer<
  typeof updateBookingStatusSchema
>;

// ---------------------------------------------------------------------------
// Testimonials
// ---------------------------------------------------------------------------

export const createTestimonialSchema = z.object({
  clientName: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  content: z.string().trim().min(10, "Testimoni minimal 10 karakter").max(2000),
  rating: z.coerce.number().int().min(1).max(5).default(5),
});
export type CreateTestimonialInput = z.infer<typeof createTestimonialSchema>;

export const updateTestimonialSchema = z.object({
  approved: z.boolean(),
});
export type UpdateTestimonialInput = z.infer<typeof updateTestimonialSchema>;

// ---------------------------------------------------------------------------
// DTO response API — dikonsumsi apps/web & apps/backoffice via HTTP
// (bukan via import @rascal/db). Timestamp berupa string ISO hasil JSON.
// ---------------------------------------------------------------------------

export interface ArtistDTO {
  active: boolean;
  avatarUrl: string | null;
  bio: string;
  createdAt: string;
  id: number;
  instagram: string | null;
  name: string;
  slug: string;
  specialty: string;
  updatedAt: string;
}

export interface ServiceDTO {
  active: boolean;
  createdAt: string;
  description: string;
  durationMinutes: number | null;
  id: number;
  name: string;
  priceMax: number;
  priceMin: number;
  slug: string;
  updatedAt: string;
}

export interface PortfolioItemDTO {
  artistId: number;
  artistName: string | null;
  createdAt: string;
  description: string;
  featured: boolean;
  id: number;
  imageUrl: string | null;
  style: string;
  title: string;
  updatedAt: string;
}

export interface TestimonialDTO {
  approved: boolean;
  clientName: string;
  content: string;
  createdAt: string;
  id: number;
  rating: number;
  updatedAt: string;
}

export interface BookingDTO {
  artistId: number | null;
  createdAt: string;
  customerEmail: string;
  customerName: string;
  customerPhone: string;
  id: number;
  idea: string;
  preferredDate: string | null;
  serviceId: number | null;
  status: BookingStatus;
  updatedAt: string;
}

export interface LoginResponseDTO {
  token: string;
  user: { id: number; name: string; email: string; role: string };
}
