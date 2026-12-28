/**
 * Seed data awal untuk development.
 * Aman dijalankan berulang: melewati seeding jika tabel artists sudah terisi.
 *
 * Akun backoffice default (development saja):
 *   email: admin@rascal.tattoo
 *   password: rascal123
 */
import { hashPassword } from "@rascal/shared/auth";
import { createLogger } from "@rascal/shared/logger";
import { db, sqlite } from "./client";
import {
  adminUsers,
  artists,
  bookings,
  portfolioItems,
  services,
  testimonials,
} from "./schema";

const logger = createLogger("db");

const existing = db.select({ id: artists.id }).from(artists).limit(1).all();
if (existing.length > 0) {
  logger.info("database sudah berisi data — seed dilewati");
  sqlite.close();
  process.exit(0);
}

const insertedArtists = db
  .insert(artists)
  .values([
    {
      name: "Bima Sakti",
      slug: "bima-sakti",
      specialty: "Blackwork & Geometric",
      bio: "Spesialis blackwork dengan pendekatan geometris presisi. 10 tahun pengalaman, langganan konvensi tattoo Asia Tenggara.",
      instagram: "@bimasakti.ink",
    },
    {
      name: "Rania Putri",
      slug: "rania-putri",
      specialty: "Fine Line & Floral",
      bio: "Fokus pada fine line halus dan motif floral custom. Percaya tattoo adalah cerita yang dipakai seumur hidup.",
      instagram: "@rania.draws",
    },
    {
      name: "Joko Prasetyo",
      slug: "joko-prasetyo",
      specialty: "Japanese Traditional",
      bio: "Mendalami irezumi tradisional Jepang: koi, naga, dan topeng hannya dengan warna solid khas old school.",
      instagram: "@joko.irezumi",
    },
  ])
  .returning()
  .all();

const [bima, rania, joko] = insertedArtists;

const insertedServices = db
  .insert(services)
  .values([
    {
      name: "Tattoo Kecil (S - M)",
      slug: "tattoo-kecil",
      description:
        "Desain sederhana ukuran 5-10 cm: simbol, tulisan, atau motif minimalis.",
      priceMin: 500_000,
      priceMax: 1_500_000,
      durationMinutes: 60,
    },
    {
      name: "Tattoo Medium (M - L)",
      slug: "tattoo-medium",
      description: "Karya detail ukuran 10-20 cm dengan shading dan warna.",
      priceMin: 1_500_000,
      priceMax: 4_000_000,
      durationMinutes: 180,
    },
    {
      name: "Full Sleeve / Back Piece",
      slug: "full-sleeve-back-piece",
      description:
        "Proyek besar multi-sesi. Termasuk sesi konsultasi desain dan touch-up gratis.",
      priceMin: 8_000_000,
      priceMax: 25_000_000,
      durationMinutes: 480,
    },
    {
      name: "Cover Up",
      slug: "cover-up",
      description:
        "Menutupi tattoo lama dengan desain baru. Konsultasi wajib untuk menilai kanvas.",
      priceMin: 2_000_000,
      priceMax: 6_000_000,
      durationMinutes: 240,
    },
  ])
  .returning()
  .all();

const [kecil, , sleeve, coverUp] = insertedServices;

db.insert(portfolioItems)
  .values([
    {
      artistId: bima.id,
      title: "Mandala Lengan",
      description:
        "Blackwork mandala full lengan bawah dengan dotwork presisi.",
      style: "Blackwork",
      featured: true,
    },
    {
      artistId: bima.id,
      title: "Geometric Wolf",
      style: "Geometric",
      featured: true,
    },
    {
      artistId: rania.id,
      title: "Peony Fine Line",
      description: "Bunga peony fine line di pergelangan tangan.",
      style: "Fine Line",
      featured: true,
    },
    {
      artistId: rania.id,
      title: "Botanical Arm",
      style: "Floral",
      featured: false,
    },
    {
      artistId: joko.id,
      title: "Koi Fish Sleeve",
      description: "Irezumi koi setengah lengan dengan warna tradisional.",
      style: "Japanese",
      featured: true,
    },
    {
      artistId: joko.id,
      title: "Hannya Mask",
      style: "Japanese",
      featured: false,
    },
  ])
  .run();

db.insert(testimonials)
  .values([
    {
      clientName: "Dimas A.",
      content:
        "Pengerjaan sangat rapi dan steril. Bima sabar sekali menjelaskan prosesnya, hasil mandala saya presisi banget.",
      rating: 5,
      approved: true,
    },
    {
      clientName: "Sinta M.",
      content:
        "Fine line dari Rania lembut dan detailnya tetap tajam setelah sebulan. Studio-nya nyaman dan privasi terjaga.",
      rating: 5,
      approved: true,
    },
    {
      clientName: "Yoga P.",
      content:
        "Cover up tattoo lama saya jadi karya baru yang jauh lebih bagus. Worth every rupiah.",
      rating: 4,
      approved: true,
    },
    {
      clientName: "Anonim",
      content: "Testimoni ini menunggu moderasi dari backoffice.",
      rating: 3,
      approved: false,
    },
  ])
  .run();

db.insert(bookings)
  .values([
    {
      artistId: rania.id,
      serviceId: kecil.id,
      customerName: "Nadia Rahma",
      customerEmail: "nadia@example.com",
      customerPhone: "081234567801",
      idea: "Tulisan koordinat laut favorit orang tua saya, fine line di pergelangan.",
      preferredDate: "2026-01-15",
      status: "pending",
    },
    {
      artistId: joko.id,
      serviceId: sleeve.id,
      customerName: "Bagus W.",
      customerEmail: "bagus@example.com",
      customerPhone: "081234567802",
      idea: "Lanjutan sleeve koi, mau tambah elemen air dan bunga sakura.",
      preferredDate: "2026-01-20",
      status: "confirmed",
    },
    {
      artistId: bima.id,
      serviceId: coverUp.id,
      customerName: "Fajar N.",
      customerEmail: "fajar@example.com",
      customerPhone: "081234567803",
      idea: "Cover up tattoo nama mantan di lengan atas jadi motif geometric.",
      status: "completed",
    },
  ])
  .run();

db.insert(adminUsers)
  .values([
    {
      email: "admin@rascal.tattoo",
      name: "Admin Rascal",
      passwordHash: hashPassword("rascal123"),
      role: "admin",
    },
    {
      email: "bima@rascal.tattoo",
      name: "Bima Sakti",
      passwordHash: hashPassword("rascal123"),
      role: "artist",
    },
  ])
  .run();

sqlite.close();
logger.info(
  {
    artists: 3,
    services: 4,
    portfolioItems: 6,
    testimonials: 4,
    bookings: 3,
    adminUsers: 2,
  },
  "seed selesai"
);
logger.info("login backoffice: admin@rascal.tattoo / rascal123");
