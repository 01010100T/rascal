/**
 * Generator SQL seed untuk D1 lokal.
 *
 * Dijalankan di Node (tsx) — hash password scrypt dihitung di sini, lalu SQL
 * yang dihasilkan dieksekusi ke D1 lokal via wrangler (dijalankan dari
 * apps/api, lihat script `db:seed` di apps/api/package.json):
 *   wrangler d1 execute DB --local --file=../../packages/db/.seed.sql
 *
 * Seed bersifat reset: mengosongkan tabel lalu mengisi ulang data contoh,
 * sehingga aman dijalankan berulang.
 *
 * Akun backoffice default (development saja):
 *   email: admin@rascal.tattoo  password: rascal123
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hashPassword } from "@rascal/shared/auth";

const here = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.resolve(here, "../.seed.sql");

const q = (value: string) => `'${value.replace(/'/gu, "''")}'`;
const b = (value: boolean) => (value ? 1 : 0);

const statements: string[] = [];

// Reset — urut dari tabel anak ke induk agar aman terhadap foreign key.
for (const table of [
  "bookings",
  "portfolio_items",
  "testimonials",
  "admin_users",
  "artists",
  "services",
]) {
  statements.push(`DELETE FROM ${table};`);
}

// --- Artists ---
const artistsData = [
  {
    id: 1,
    name: "Bima Sakti",
    slug: "bima-sakti",
    specialty: "Blackwork & Geometric",
    bio: "Spesialis blackwork dengan pendekatan geometris presisi. 10 tahun pengalaman, langganan konvensi tattoo Asia Tenggara.",
    instagram: "@bimasakti.ink",
  },
  {
    id: 2,
    name: "Rania Putri",
    slug: "rania-putri",
    specialty: "Fine Line & Floral",
    bio: "Fokus pada fine line halus dan motif floral custom. Percaya tattoo adalah cerita yang dipakai seumur hidup.",
    instagram: "@rania.draws",
  },
  {
    id: 3,
    name: "Joko Prasetyo",
    slug: "joko-prasetyo",
    specialty: "Japanese Traditional",
    bio: "Mendalami irezumi tradisional Jepang: koi, naga, dan topeng hannya dengan warna solid khas old school.",
    instagram: "@joko.irezumi",
  },
];
for (const a of artistsData) {
  statements.push(
    `INSERT INTO artists (id, name, slug, bio, specialty, avatar_url, instagram, active) VALUES (${a.id}, ${q(a.name)}, ${q(a.slug)}, ${q(a.bio)}, ${q(a.specialty)}, NULL, ${q(a.instagram)}, 1);`
  );
}

// --- Services ---
const servicesData = [
  {
    id: 1,
    name: "Tattoo Kecil (S - M)",
    slug: "tattoo-kecil",
    description:
      "Desain sederhana ukuran 5-10 cm: simbol, tulisan, atau motif minimalis.",
    priceMin: 500_000,
    priceMax: 1_500_000,
    durationMinutes: 60,
  },
  {
    id: 2,
    name: "Tattoo Medium (M - L)",
    slug: "tattoo-medium",
    description: "Karya detail ukuran 10-20 cm dengan shading dan warna.",
    priceMin: 1_500_000,
    priceMax: 4_000_000,
    durationMinutes: 180,
  },
  {
    id: 3,
    name: "Full Sleeve / Back Piece",
    slug: "full-sleeve-back-piece",
    description:
      "Proyek besar multi-sesi. Termasuk sesi konsultasi desain dan touch-up gratis.",
    priceMin: 8_000_000,
    priceMax: 25_000_000,
    durationMinutes: 480,
  },
  {
    id: 4,
    name: "Cover Up",
    slug: "cover-up",
    description:
      "Menutupi tattoo lama dengan desain baru. Konsultasi wajib untuk menilai kanvas.",
    priceMin: 2_000_000,
    priceMax: 6_000_000,
    durationMinutes: 240,
  },
];
for (const s of servicesData) {
  statements.push(
    `INSERT INTO services (id, name, slug, description, price_min, price_max, duration_minutes, active) VALUES (${s.id}, ${q(s.name)}, ${q(s.slug)}, ${q(s.description)}, ${s.priceMin}, ${s.priceMax}, ${s.durationMinutes}, 1);`
  );
}

// --- Portfolio ---
const portfolioData = [
  {
    id: 1,
    artistId: 1,
    title: "Mandala Lengan",
    description: "Blackwork mandala full lengan bawah dengan dotwork presisi.",
    style: "Blackwork",
    featured: true,
  },
  {
    id: 2,
    artistId: 1,
    title: "Geometric Wolf",
    description: "",
    style: "Geometric",
    featured: true,
  },
  {
    id: 3,
    artistId: 2,
    title: "Peony Fine Line",
    description: "Bunga peony fine line di pergelangan tangan.",
    style: "Fine Line",
    featured: true,
  },
  {
    id: 4,
    artistId: 2,
    title: "Botanical Arm",
    description: "",
    style: "Floral",
    featured: false,
  },
  {
    id: 5,
    artistId: 3,
    title: "Koi Fish Sleeve",
    description: "Irezumi koi setengah lengan dengan warna tradisional.",
    style: "Japanese",
    featured: true,
  },
  {
    id: 6,
    artistId: 3,
    title: "Hannya Mask",
    description: "",
    style: "Japanese",
    featured: false,
  },
];
for (const p of portfolioData) {
  statements.push(
    `INSERT INTO portfolio_items (id, artist_id, title, description, image_url, style, featured) VALUES (${p.id}, ${p.artistId}, ${q(p.title)}, ${q(p.description)}, NULL, ${q(p.style)}, ${b(p.featured)});`
  );
}

// --- Testimonials ---
const testimonialsData = [
  {
    id: 1,
    clientName: "Dimas A.",
    content:
      "Pengerjaan sangat rapi dan steril. Bima sabar sekali menjelaskan prosesnya, hasil mandala saya presisi banget.",
    rating: 5,
    approved: true,
  },
  {
    id: 2,
    clientName: "Sinta M.",
    content:
      "Fine line dari Rania lembut dan detailnya tetap tajam setelah sebulan. Studio-nya nyaman dan privasi terjaga.",
    rating: 5,
    approved: true,
  },
  {
    id: 3,
    clientName: "Yoga P.",
    content:
      "Cover up tattoo lama saya jadi karya baru yang jauh lebih bagus. Worth every rupiah.",
    rating: 4,
    approved: true,
  },
  {
    id: 4,
    clientName: "Anonim",
    content: "Testimoni ini menunggu moderasi dari backoffice.",
    rating: 3,
    approved: false,
  },
];
for (const t of testimonialsData) {
  statements.push(
    `INSERT INTO testimonials (id, client_name, content, rating, approved) VALUES (${t.id}, ${q(t.clientName)}, ${q(t.content)}, ${t.rating}, ${b(t.approved)});`
  );
}

// --- Bookings ---
const bookingsData = [
  {
    id: 1,
    artistId: 2,
    serviceId: 1,
    customerName: "Nadia Rahma",
    customerEmail: "nadia@example.com",
    customerPhone: "081234567801",
    idea: "Tulisan koordinat laut favorit orang tua saya, fine line di pergelangan.",
    preferredDate: "2026-01-15",
    status: "pending",
  },
  {
    id: 2,
    artistId: 3,
    serviceId: 3,
    customerName: "Bagus W.",
    customerEmail: "bagus@example.com",
    customerPhone: "081234567802",
    idea: "Lanjutan sleeve koi, mau tambah elemen air dan bunga sakura.",
    preferredDate: "2026-01-20",
    status: "confirmed",
  },
  {
    id: 3,
    artistId: 1,
    serviceId: 4,
    customerName: "Fajar N.",
    customerEmail: "fajar@example.com",
    customerPhone: "081234567803",
    idea: "Cover up tattoo nama mantan di lengan atas jadi motif geometric.",
    preferredDate: null,
    status: "completed",
  },
];
for (const bk of bookingsData) {
  statements.push(
    `INSERT INTO bookings (id, artist_id, service_id, customer_name, customer_email, customer_phone, idea, preferred_date, status) VALUES (${bk.id}, ${bk.artistId}, ${bk.serviceId}, ${q(bk.customerName)}, ${q(bk.customerEmail)}, ${q(bk.customerPhone)}, ${q(bk.idea)}, ${bk.preferredDate === null ? "NULL" : q(bk.preferredDate)}, ${q(bk.status)});`
  );
}

// --- Admin users (hash scrypt dihitung di Node saat generate) ---
const adminsData = [
  { id: 1, email: "admin@rascal.tattoo", name: "Admin Rascal", role: "admin" },
  { id: 2, email: "bima@rascal.tattoo", name: "Bima Sakti", role: "artist" },
];
for (const a of adminsData) {
  statements.push(
    `INSERT INTO admin_users (id, email, name, password_hash, role) VALUES (${a.id}, ${q(a.email)}, ${q(a.name)}, ${q(hashPassword("rascal123"))}, ${q(a.role)});`
  );
}

fs.writeFileSync(outPath, `${statements.join("\n")}\n`);
console.log(
  `Seed SQL ditulis ke ${outPath} (${statements.length} statement). ` +
    "Jalankan via: wrangler d1 execute DB --local --file=../../packages/db/.seed.sql (dari apps/api)"
);
console.log("Login backoffice: admin@rascal.tattoo / rascal123");
