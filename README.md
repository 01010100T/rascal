# Rascal — Monorepo Studio Tattoo

Website profil studio tattoo (landing page + backoffice terpisah) dan REST API,
dibangun sebagai monorepo **pnpm workspaces** dengan versi dependensi
terpusat via fitur **`catalog:`**. App Next.js adalah klien HTTP murni;
API adalah satu-satunya pemilik database (**D1**) & storage (**R2**).

## Stack

| Bagian            | Teknologi                                                                                                            |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- |
| `apps/web`        | Next.js 16 (App Router), Tailwind CSS 4, React 19, R3F (`@react-three/fiber` + `three`), GSAP + ScrollTrigger, Lenis |
| `apps/backoffice` | Next.js 16 (App Router), Tailwind CSS 4 — panel admin terpisah (port 3001)                                           |
| `apps/api`        | Hono di Cloudflare Workers — satu-satunya pemilik D1 & R2; dev lokal via `wrangler dev` (:8787) |
| `packages/db`     | Drizzle ORM + D1 — client tunggal, dipakai hanya oleh `apps/api`; drizzle-kit untuk generate migrasi |
| `packages/shared` | Skema Zod & tipe DTO bersama, helper auth (scrypt + token HMAC), logger pino                                         |
| Logging           | [pino](https://getpino.io) — JSON terstruktur ke stdout, child logger per service                                    |

## Struktur

```text
rascal/
├── apps/
│   ├── web/          # Next.js — landing page situs utama (port 3000)
│   ├── backoffice/   # Next.js — panel admin terpisah (port 3001)
│   └── api/          # Hono REST API di Workers (wrangler dev :8787) — pemilik D1 & R2
├── packages/
│   ├── db/           # @rascal/db — skema Drizzle, client D1, generator seed SQL
│   └── shared/       # @rascal/shared — skema Zod, DTO, auth, logger
├── pnpm-workspace.yaml   # workspaces + catalog:
├── biome.jsonc           # konfigurasi Ultracite (Biome)
├── package.json
├── tsconfig.base.json
└── .env.example
```

## Prasyarat

- Node.js >= 22
- pnpm 10 (`corepack enable` atau `npm i -g pnpm`)

## Quick start

```fish
# 1. Install dependensi + salin config env (satu lockfile di root)
pnpm install
cp .env.example .env

# 2. Siapkan database D1 lokal: generate migrasi (saat skema berubah),
#    terapkan ke D1 lokal, lalu seed (reset + data contoh + akun backoffice)
pnpm db:generate     # hanya perlu diulang ketika packages/db/src/schema.ts berubah
pnpm db:migrate      # wrangler d1 migrations apply DB --local
pnpm db:seed         # generate SQL seed + wrangler d1 execute --local (aman diulang)

# 3. Jalankan aplikasi
pnpm dev:api         # REST API Worker di http://localhost:8787 (wrangler dev, D1 lokal)
pnpm dev:web         # situs utama di http://localhost:3000
pnpm dev:backoffice  # panel admin di http://localhost:3001
# atau ketiganya sekaligus:
pnpm dev
```

Buka http://localhost:3000 untuk situs utama, http://localhost:3001 untuk
backoffice (login di http://localhost:3001/login), dan
http://localhost:8787/health untuk cek API. Alur data:
`Next.js → HTTP → API Worker (:8787) → D1 lokal`.

**Akun backoffice default (development):**

```text
email:    admin@rascal.tattoo
password: rascal123
```

## Variabel environment

Salin `.env.example` ke `.env` di root. Semua variabel opsional saat
development (ada default di kode):

| Variabel                     | Default                 | Keterangan                                                          |
| ---------------------------- | ----------------------- | ------------------------------------------------------------------- |
| `AUTH_SECRET`                | `rascal-dev-secret`     | Secret HMAC token sesi — dipakai API (penerbit) & backoffice (verifikasi lokal); **wajib diganti di production** (`wrangler secret put`) |
| `API_URL`                    | `http://localhost:8787` | URL REST API — dipakai web & backoffice untuk fetch server-side |
| `LOG_LEVEL`                  | `info`                  | Level log (`debug`/`info`/`warn`/`error`)                  |
| `NEXT_PUBLIC_SITE_URL`       | `http://localhost:3000` | URL situs utama — dipakai backoffice untuk link kembali ke situs    |
| `NEXT_PUBLIC_BACKOFFICE_URL` | `http://localhost:3001` | URL backoffice — dipakai web untuk link ke panel admin              |

`apps/web` dan `apps/backoffice` memuat `.env` root via `loadEnvConfig` di
`next.config.ts`. `apps/api` (Worker) membaca env yang sama via flag
`--env-file ../../.env` pada script `dev`-nya — jadi `AUTH_SECRET` punya
**satu sumber** untuk penerbit token (API) dan verifikator (backoffice).
Variabel environment shell selalu menang atas file `.env`.
Catatan fish: set variabel satu perintah dengan `env KEY=value pnpm dev:api`.

## Scripts (dari root)

| Perintah                                      | Fungsi                                       |
| --------------------------------------------- | -------------------------------------------- |
| `pnpm dev`                                    | Jalankan semua app secara paralel            |
| `pnpm dev:web` / `dev:backoffice` / `dev:api` | Jalankan satu app saja                       |
| `pnpm build`                                  | Build seluruh workspace                      |
| `pnpm typecheck`                              | `tsc --noEmit` di semua workspace            |
| `pnpm lint`                                   | Ultracite (Biome) check seluruh repo         |
| `pnpm lint:fix`                               | Ultracite fix — auto-fix + format            |
| `pnpm db:generate`                            | Generate file migrasi SQL dari skema Drizzle |
| `pnpm db:migrate`                             | Terapkan migrasi ke D1 lokal (`wrangler ... --local`) |
| `pnpm db:migrate:remote`                      | Terapkan migrasi ke D1 remote (butuh login) |
| `pnpm db:seed`                                | Reset + isi data contoh ke D1 lokal via SQL |

## REST API (ringkasan)

Publik:

```text
GET  /health
GET  /api/artists              GET  /api/artists/:slug
GET  /api/services             GET  /api/portfolio?featured=1&artistId=2
GET  /api/testimonials         POST /api/bookings
                               POST /api/testimonials
                               POST /api/auth/login
```

Admin (header `Authorization: Bearer <token>` dari `/api/auth/login`):

```text
GET    /api/admin/overview
GET    /api/admin/bookings          PATCH /api/admin/bookings/:id
GET/POST /api/admin/artists         GET/POST /api/admin/services
GET/POST /api/admin/portfolio
GET    /api/admin/testimonials      PATCH /api/admin/testimonials/:id
                                    DELETE /api/admin/testimonials/:id
```

## Logging

Semua runtime memakai logger bersama `@rascal/shared/logger` (JSON
terstruktur dengan field `service`): **pino** di runtime Node, dan emisi
`console` berformat JSON identik di Cloudflare Workers (stream pino tidak
tertangkap Worker logs). `createLogger("api" | "web" | "backoffice" | "db")`
mengembalikan logger yang otomatis membawa field `service` di setiap baris
log. Level diatur dengan env `LOG_LEVEL` (default `info`).

- **API**: setiap request (method, path, status, durasi), login berhasil/gagal,
  akses admin tanpa token, dan error tak ter-handle.
- **Web**: booking baru dari formulir landing page.
- **Backoffice**: login berhasil/gagal.
- **DB**: hasil migrasi dan seed.

## Persiapan Cloudflare

Setiap app sudah memiliki konfigurasi Wrangler sendiri (`wrangler.jsonc` di
direktori app) dengan binding **D1** (database) dan **R2** (penyimpanan gambar
untuk fitur upload nanti):

| App               | Config                                    | Binding                                            |
| ----------------- | ----------------------------------------- | -------------------------------------------------- |
| `apps/api`        | `wrangler.jsonc` → `src/worker.ts`        | D1 (`DB`), R2 (`IMAGES`)                           |
| `apps/web`        | `wrangler.jsonc` → `.open-next/worker.js` | D1 (`DB`) — gambar disajikan via URL publik bucket |
| `apps/backoffice` | `wrangler.jsonc` → `.open-next/worker.js` | D1 (`DB`), R2 (`IMAGES` — upload dari panel admin) |

Ketiganya menunjuk ke **satu database D1 yang sama** (`rascal`) dan satu bucket
R2 (`rascal-images`). Script per app: `cf:dev` (`wrangler dev`) dan `cf:deploy`
(`wrangler deploy`) — jalankan dari direktori app atau via
`pnpm --filter <app> cf:dev`. Login akun: `pnpm wrangler login` dari root.

### Mengisi placeholder

1. `pnpm wrangler login`
2. `pnpm wrangler d1 create rascal` → salin `database_id` ke ketiga
   `wrangler.jsonc` (ganti `PASTE_DATABASE_ID_DI_SINI`)
3. `pnpm wrangler r2 bucket create rascal-images`
4. Untuk `wrangler dev` lokal, buat `.dev.vars` di tiap app berisi
   `AUTH_SECRET=...` (file ini sudah di-gitignore bersama `.wrangler/` dan
   `.open-next/`)

### Prasyarat kode yang masih pending

Config di atas adalah **template** — deploy belum bisa jalan sampai refactor
berikut selesai:

1. **Dual client database (D1).** better-sqlite3 adalah modul native yang tidak
   bisa jalan di Workers. Rencana: semua call site query diubah memakai `await`
   (aman untuk driver sync maupun async), lalu client dipilih via env — lokal
   tetap better-sqlite3, production D1.
2. **OpenNext untuk app Next.js** (`apps/web`, `apps/backoffice`): pasang
   `@opennextjs/cloudflare`, tambah `open-next.config.ts`; build-nya
   menghasilkan `.open-next/` yang ditunjuk `main`/`assets` di config. Kedua
   app bersifat dinamis (SSR + server actions) sehingga butuh Workers +
   OpenNext, bukan Pages statis.
3. **Migrasi D1**: terapkan migrasi Drizzle yang ada via
   `wrangler d1 migrations apply rascal` — lokasi SQL sudah di-wire lewat
   `migrations_dir` di masing-masing config.

Entry Worker untuk API (`apps/api/src/worker.ts`) sudah ada. Konvensi deploy
tetap per-app: deploy satu app tidak menyentuh app lain; root hanya menyimpan
script lingkup repo (lint, typecheck, build, `db:*`) plus wrapper tipis
opsional seperti `"deploy:api": "pnpm --filter api deploy"`.

## Catatan monorepo

- **Satu `pnpm-lock.yaml` di root** — jangan jalankan `pnpm install` di dalam
  sub-direktori app/package.
- Semua versi dependensi eksternal didefinisikan sekali di `catalog:` pada
  `pnpm-workspace.yaml`; `package.json` tiap workspace mereferensikannya
  dengan `"nama-paket": "catalog:"`. Untuk menaikkan versi, ubah di satu
  tempat lalu jalankan `pnpm install`.
- Package internal (`@rascal/db`, `@rascal/shared`) di-consume sebagai source
  TypeScript langsung (tanpa build step) — `apps/web` meng-compile-nya via
  `transpilePackages`, `apps/api` via `tsx`.
- Database kini **D1 saja** (single client): tidak ada file SQLite lokal.
  State D1 lokal tersimpan di `apps/api/.wrangler/` (di-gitignore). Reset
  lokal: hapus direktori tersebut lalu jalankan `pnpm db:migrate && pnpm db:seed`.
- Lint & format ditangani **Ultracite** (preset Biome `core` + `next` +
  `react`) dengan satu konfigurasi di `biome.jsonc` root — ESLint tidak
  dipakai lagi. Jalankan `pnpm lint` / `pnpm lint:fix` dari root.
- File database (`data/*.db*` termasuk WAL/SHM), `node_modules`, dan `.env*`
  (kecuali `.env.example`) sudah masuk `.gitignore` root.
