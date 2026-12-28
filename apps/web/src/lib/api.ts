/**
 * Helper fetch ke REST API (apps/api).
 *
 * API_URL di-set via env (root .env, dimuat loadEnvConfig di next.config.ts).
 * Default lokal menunjuk API Worker via `wrangler dev` di :8787.
 * Di production Workers, vars.API_URL dari wrangler.jsonc dibaca via
 * process.env (nodejs_compat).
 */
const API_URL = process.env.API_URL ?? "http://localhost:8787";

/**
 * Fetch ke REST API. Melempar Error dengan pesan error dari API
 * (atau pesan issue validasi pertama) bila response tidak OK.
 */
export async function apiFetch<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    if (typeof body === "object" && body !== null) {
      const b = body as {
        error?: unknown;
        issues?: { message?: unknown }[];
      };
      const firstIssue = Array.isArray(b.issues) ? b.issues[0]?.message : null;
      if (firstIssue) {
        throw new Error(String(firstIssue));
      }
      if (b.error) {
        throw new Error(String(b.error));
      }
    }
    throw new Error(`HTTP ${res.status}`);
  }
  return body as T;
}
