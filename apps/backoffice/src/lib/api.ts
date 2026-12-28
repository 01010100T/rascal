import type { LoginResponseDTO } from "@rascal/shared";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "./auth";

/**
 * Helper fetch ke REST API (apps/api) dengan token Bearer dari cookie sesi.
 * API_URL di-set via env (root .env); default lokal http://localhost:8787
 * (wrangler dev).
 */
const API_URL = process.env.API_URL ?? "http://localhost:8787";

interface RequestInit {
  body?: string;
  method?: string;
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  withAuth = true
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (withAuth) {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE)?.value;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${API_URL}${path}`, {
    method: init.method ?? "GET",
    body: init.body,
    headers,
    cache: "no-store",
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

/** Fetch ke endpoint API dengan Authorization: Bearer <token sesi>. */
export function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  return request<T>(path, init, true);
}

/** Login via API — tanpa header auth (belum ada sesi). */
export function apiLogin(
  email: string,
  password: string
): Promise<LoginResponseDTO> {
  return request<LoginResponseDTO>(
    "/api/auth/login",
    { method: "POST", body: JSON.stringify({ email, password }) },
    false
  );
}
