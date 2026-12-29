# Rascal — Monorepo Studio Tattoo

Website profil studio tattoo (landing page + backoffice terpisah) dan REST API,
dibangun sebagai monorepo **pnpm workspaces** dengan versi dependensi
terpusat via fitur **`catalog:`**. App Next.js adalah klien HTTP murni;
API adalah satu-satunya pemilik database (**D1**) & storage (**R2**).

> **Status saat ini**: fondasi siap hingga seeder — monorepo, skema DB +
> migrasi, seed akun backoffice, API Worker dengan `/health` +
> `/api/auth/login`, auth (scrypt + token HMAC), dan logger. **Web** sudah
> punya hero single-screen (diadaptasi dari `.cache/reference-web.html`,
> di-gitignore); **backoffice** masih shell kosong dan endpoint fitur
> **belum ada** — sisanya dibangun **bertahap sesuai perintah**.

## Stack

| Bagian            | Teknologi                                                                                            |
| ----------------- | ---------------------------------------------------------------------------------------------------- |
| `apps/web`        | Next.js 16 (App Router), Tailwind CSS 4, React 19 — hero single-screen (Inter + UnifrakturMaguntia)  |
| `apps/backoffice` | Next.js 16 (App Router), Tailwind CSS 4 — panel admin (port 3001), shell kosong                      |
| `apps/api`        | Hono di Cloudflare Workers — satu-satunya pemilik D1 & R2; dev lokal via `wrangler dev` (:8787)      |
| `packages/db`     | Drizzle ORM + D1 — client tunggal, dipakai hanya oleh `apps/api`; drizzle-kit untuk generate migrasi |
| `packages/shared` | Skema Zod & tipe DTO bersama, helper auth (scrypt + token HMAC), logger pino                         |
| Logging           | [pino](https://getpino.io) — JSON terstruktur ke stdout, child logger per service                    |

## Struktur

```text
rascal/
├── apps/
│   ├── web/          # Next.js — situs utama (port 3000) — hero single-screen
│   ├── backoffice/   # Next.js — panel admin (port 3001), shell kosong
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
#    terapkan ke D1 lokal, lalu seed (reset + akun backoffice saja)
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

Saat ini `http://localhost:3000` (web) dan `http://localhost:3001`
(backoffice) masih menampilkan halaman kosong — tampilan dibangun bertahap.
Cek API di http://localhost:8787/health. Alur data ke depannya:
`Next.js → HTTP → API Worker (:8787) → D1 lokal`.

**Akun backoffice default (development):**

```text
email:    admin@rascal.tattoo
password: rascal123
```

## Variabel environment

Salin `.env.example` ke `.env` di root. Semua variabel opsional saat
development (ada default di kode):

| Variabel                     | Default                 | Keterangan                                                                                                                               |
| ---------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `AUTH_SECRET`                | `rascal-dev-secret`     | Secret HMAC token sesi — dipakai API (penerbit) & backoffice (verifikasi lokal); **wajib diganti di production** (`wrangler secret put`) |
| `API_URL`                    | `http://localhost:8787` | URL REST API — dipakai web & backoffice untuk fetch server-side                                                                          |
| `LOG_LEVEL`                  | `info`                  | Level log (`debug`/`info`/`warn`/`error`)                                                                                                |
| `NEXT_PUBLIC_SITE_URL`       | `http://localhost:3000` | URL situs utama — dipakai backoffice untuk link kembali ke situs                                                                         |
| `NEXT_PUBLIC_BACKOFFICE_URL` | `http://localhost:3001` | URL backoffice — dipakai web untuk link ke panel admin                                                                                   |

`apps/web` dan `apps/backoffice` memuat `.env` root via `loadEnvConfig` di
`next.config.ts`. `apps/api` (Worker) membaca env yang sama via flag
`--env-file ../../.env` pada script `dev`-nya — jadi `AUTH_SECRET` punya
**satu sumber** untuk penerbit token (API) dan verifikator (backoffice).
Variabel environment shell selalu menang atas file `.env`.
Catatan fish: set variabel satu perintah dengan `env KEY=value pnpm dev:api`.

## Scripts (dari root)

| Perintah                                      | Fungsi                                                |
| --------------------------------------------- | ----------------------------------------------------- |
| `pnpm dev`                                    | Jalankan semua app secara paralel                     |
| `pnpm dev:web` / `dev:backoffice` / `dev:api` | Jalankan satu app saja                                |
| `pnpm build`                                  | Build seluruh workspace                               |
| `pnpm typecheck`                              | `tsc --noEmit` di semua workspace                     |
| `pnpm lint`                                   | Ultracite (Biome) check seluruh repo                  |
| `pnpm lint:fix`                               | Ultracite fix — auto-fix + format                     |
| `pnpm db:generate`                            | Generate file migrasi SQL dari skema Drizzle          |
| `pnpm db:migrate`                             | Terapkan migrasi ke D1 lokal (`wrangler ... --local`) |
| `pnpm db:migrate:remote`                      | Terapkan migrasi ke D1 remote (butuh login)           |
| `pnpm db:seed`                                | Reset + isi akun backoffice ke D1 lokal via SQL       |

## REST API (ringkasan)

Saat ini hanya:

```text
GET  /health
POST /api/auth/login
```

Endpoint fitur (artists, services, portfolio, bookings, testimonials, dan
admin CRUD-nya) **belum ada** — ditambahkan bertahap sesuai perintah. Guard
admin sudah terpasang: semua path `/api/admin/*` mengembalikan `401` tanpa
header `Authorization: Bearer <token>` yang valid (token dari `/api/auth/login`).

## Logging

Semua runtime memakai logger bersama `@rascal/shared/logger` (JSON
terstruktur dengan field `service`): **pino** di runtime Node, dan emisi
`console` berformat JSON identik di Cloudflare Workers (stream pino tidak
tertangkap Worker logs). `createLogger("api" | "web" | "backoffice" | "db")`
mengembalikan logger yang otomatis membawa field `service` di setiap baris
log. Level diatur dengan env `LOG_LEVEL` (default `info`).

- **API**: setiap request (method, path, status, durasi), login berhasil/gagal,
  akses admin tanpa token, dan error tak ter-handle.
- **Web & backoffice**: helper logger siap dipakai (`createLogger("web")` /
  `createLogger("backoffice")` sudah terpasang di `src/lib/actions.ts`);
  pemicu log menyusul bersama tampilan.
- **DB**: hasil migrasi dan seed.

## Cloudflare

Arsitektur deploy: **API adalah satu-satunya pemilik D1 & R2**; `apps/web` &
`apps/backoffice` adalah klien HTTP murni yang memanggil API via `API_URL`.

Alur data: `Browser → Next.js → HTTP → API Hono (Worker) → D1 + R2`.

Status saat ini:

- **API sudah Worker-native dan terverifikasi lokal** — `pnpm dev:api`
  menjalankan `wrangler dev` di :8787 dengan D1 lokal (miniflare); migrasi via
  `pnpm db:migrate`, seed via `pnpm db:seed`. Entry: `apps/api/src/index.ts`.
  `wrangler deploy --dry-run` juga lulus (bundle bersih tanpa modul native).
- **Config per app sudah ada** (`wrangler.jsonc` di tiap app):

  | App               | Entry                  | Binding                                        |
  | ----------------- | ---------------------- | ---------------------------------------------- |
  | `apps/api`        | `src/index.ts`         | D1 (`DB`) + R2 (`R2`) — pemilik data & storage |
  | `apps/web`        | `.open-next/worker.js` | tanpa binding DB — `vars.API_URL` → URL API    |
  | `apps/backoffice` | `.open-next/worker.js` | tanpa binding DB — `vars.API_URL` → URL API    |

- **Yang masih pending**:
  1. **Login & resource remote** (sekali, butuh akunmu): `pnpm wrangler login`,
     lalu dari `apps/api`: `pnpm exec wrangler d1 create rascal` (salin
     `database_id` ke `apps/api/wrangler.jsonc`, ganti dummy UUID) dan
     `pnpm exec wrangler r2 bucket create rascal-images`.
  2. **OpenNext untuk web & backoffice**: pasang `@opennextjs/cloudflare`,
     tambah `open-next.config.ts`, dan script `preview`/`deploy` via
     `opennextjs-cloudflare build && ...` — **jangan** `wrangler deploy`
     mentah di app Next.js (entry `.open-next/worker.js` baru ada setelah
     build). Dev lokal tetap `next dev` biasa dengan HMR.
  3. **Deploy berurutan**: API dulu (`pnpm --filter api deploy`), catat URL
     workers.dev-nya, isi ke `vars.API_URL` di wrangler.jsonc web &
     backoffice, baru deploy keduanya. Secret production:
     `wrangler secret put AUTH_SECRET` di app yang memakainya.
- Upload gambar nanti lewat API (backoffice → HTTP → API → R2), sehingga R2
  hanya perlu di-bind di `apps/api`.
- File lokal (`.dev.vars`, `.wrangler/`, `.open-next/`,
  `worker-configuration.d.ts`, `packages/db/.seed.sql`) sudah di-gitignore.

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
- `node_modules`, `.env*` (kecuali `.env.example`), `.dev.vars`, `.wrangler/`,
  dan artefak build (`.next/`, `.open-next/`) sudah masuk `.gitignore` root.
