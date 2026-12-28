// Entry Cloudflare Workers: instance Hono sekaligus fetch handler.
// Catatan: deploy baru berhasil setelah refactor database ke D1 — import chain
// app -> @rascal/db saat ini memuat better-sqlite3 (modul native) yang tidak
// didukung runtime Workers. Lihat README section "Persiapan Cloudflare".
export { app as default } from "./app";
