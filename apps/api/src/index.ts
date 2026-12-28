// Entry Cloudflare Workers — instance Hono sekaligus fetch handler.
// Lokal: `pnpm dev` menjalankan `wrangler dev` di http://localhost:8787
// dengan D1 lokal (miniflare). Deploy: `pnpm deploy`.
export { app as default } from "./app";
