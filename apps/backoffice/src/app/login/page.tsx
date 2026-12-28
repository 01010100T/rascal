import { redirect } from "next/navigation";
import { Field, inputClass } from "@/components/backoffice-ui";
import { loginAction } from "@/lib/actions";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Masuk Backoffice" };

// URL situs utama (apps/web) — di production mis. https://rascal.tattoo
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getSession();
  if (session) {
    redirect("/");
  }

  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="bg-coal w-full max-w-sm rounded-lg border border-white/10 p-8">
        <p className="font-display text-3xl tracking-[0.2em]">
          RASCAL<span className="text-ember">.</span>
        </p>
        <h1 className="text-bone/50 mt-2 text-xs tracking-widest uppercase">
          Backoffice — Masuk
        </h1>

        {error ? (
          <p className="border-ember/40 bg-ember/10 text-ember mt-4 rounded-md border px-4 py-2 text-sm">
            Email atau password salah.
          </p>
        ) : null}

        <form action={loginAction} className="mt-6 space-y-4">
          <Field label="Email">
            <input
              autoComplete="username"
              className={inputClass}
              name="email"
              required
              type="email"
            />
          </Field>
          <Field label="Password">
            <input
              autoComplete="current-password"
              className={inputClass}
              name="password"
              required
              type="password"
            />
          </Field>
          <button
            className="bg-blood hover:bg-ember w-full rounded-md px-6 py-3 text-sm font-semibold tracking-widest uppercase transition"
            type="submit"
          >
            Masuk
          </button>
        </form>

        <p className="text-bone/40 mt-6 text-center text-xs">
          <a className="hover:text-ember transition" href={siteUrl}>
            ← Kembali ke situs
          </a>
        </p>
      </div>
    </main>
  );
}
