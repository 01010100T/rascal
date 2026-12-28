import { adminRoles, bookingStatuses } from "@rascal/shared";
import { relations, sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Kolom timestamp bersama: disimpan sebagai unix epoch (detik).
const timestamps = {
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
};

export const artists = sqliteTable("artists", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  bio: text("bio").notNull().default(""),
  specialty: text("specialty").notNull().default(""),
  avatarUrl: text("avatar_url"),
  instagram: text("instagram"),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  ...timestamps,
});

export const services = sqliteTable("services", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull().default(""),
  /** Harga dalam rupiah (bilangan bulat). */
  priceMin: integer("price_min").notNull().default(0),
  priceMax: integer("price_max").notNull().default(0),
  durationMinutes: integer("duration_minutes"),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  ...timestamps,
});

export const portfolioItems = sqliteTable("portfolio_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  artistId: integer("artist_id")
    .notNull()
    .references(() => artists.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  imageUrl: text("image_url"),
  style: text("style").notNull().default(""),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  ...timestamps,
});

export const bookings = sqliteTable("bookings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  artistId: integer("artist_id").references(() => artists.id, {
    onDelete: "set null",
  }),
  serviceId: integer("service_id").references(() => services.id, {
    onDelete: "set null",
  }),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone").notNull().default(""),
  idea: text("idea").notNull().default(""),
  /** Tanggal preferensi klien, format ISO YYYY-MM-DD. */
  preferredDate: text("preferred_date"),
  status: text("status", { enum: bookingStatuses })
    .notNull()
    .default("pending"),
  ...timestamps,
});

export const testimonials = sqliteTable("testimonials", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  clientName: text("client_name").notNull(),
  content: text("content").notNull(),
  rating: integer("rating").notNull().default(5),
  approved: integer("approved", { mode: "boolean" }).notNull().default(false),
  ...timestamps,
});

export const adminUsers = sqliteTable("admin_users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: adminRoles }).notNull().default("artist"),
  ...timestamps,
});

// ---------------------------------------------------------------------------
// Relasi (dipakai query relasional: db.query.artists.findMany({ with: ... }))
// ---------------------------------------------------------------------------

export const artistsRelations = relations(artists, ({ many }) => ({
  portfolioItems: many(portfolioItems),
  bookings: many(bookings),
}));

export const servicesRelations = relations(services, ({ many }) => ({
  bookings: many(bookings),
}));

export const portfolioItemsRelations = relations(portfolioItems, ({ one }) => ({
  artist: one(artists, {
    fields: [portfolioItems.artistId],
    references: [artists.id],
  }),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  artist: one(artists, {
    fields: [bookings.artistId],
    references: [artists.id],
  }),
  service: one(services, {
    fields: [bookings.serviceId],
    references: [services.id],
  }),
}));

// ---------------------------------------------------------------------------
// Tipe baris hasil query
// ---------------------------------------------------------------------------

export type Artist = typeof artists.$inferSelect;
export type NewArtist = typeof artists.$inferInsert;
export type Service = typeof services.$inferSelect;
export type NewService = typeof services.$inferInsert;
export type PortfolioItem = typeof portfolioItems.$inferSelect;
export type NewPortfolioItem = typeof portfolioItems.$inferInsert;
export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;
export type Testimonial = typeof testimonials.$inferSelect;
export type NewTestimonial = typeof testimonials.$inferInsert;
export type AdminUser = typeof adminUsers.$inferSelect;
export type NewAdminUser = typeof adminUsers.$inferInsert;
