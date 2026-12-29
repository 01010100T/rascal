/**
 * Generator SQL seed untuk D1 lokal.
 *
 * Dijalankan di Node (tsx) — hash password scrypt dihitung di sini, lalu SQL
 * yang dihasilkan dieksekusi ke D1 lokal via wrangler (dijalankan dari
 * apps/api, lihat script `db:seed` di apps/api/package.json):
 *   wrangler d1 execute DB --local --file=../../packages/db/.seed.sql
 *
 * Seed bersifat reset: mengosongkan tabel lalu mengisi ulang, sehingga aman
 * dijalankan berulang.
 *
 * Saat ini seed HANYA mengisi user backoffice. Data fitur lain (artists,
 * services, portfolio, testimonials, bookings) sengaja belum di-seed —
 * ditambahkan bertahap sesuai perintah.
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

// --- User backoffice (hash scrypt dihitung di Node saat generate) ---
const adminsData = [
  { id: 1, email: "admin@rascal.tattoo", name: "Admin Rascal", role: "admin" },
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
