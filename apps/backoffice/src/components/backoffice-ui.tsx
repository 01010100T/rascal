import type { ReactNode } from "react";

export const inputClass =
  "w-full rounded-md border border-white/10 bg-ink px-3 py-2 text-sm text-bone outline-none focus:border-ember";

export const buttonClass =
  "rounded-md bg-blood px-4 py-2 text-xs font-semibold uppercase tracking-widest transition hover:bg-ember";

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: children selalu berisi kontrol form (input/select/textarea)
    <label className="block">
      <span className="text-bone/50 mb-1 block text-xs font-semibold tracking-widest uppercase">
        {label}
      </span>
      {children}
    </label>
  );
}

export function ErrorNote({ show }: { show?: boolean }) {
  if (!show) {
    return null;
  }
  return (
    <p className="border-ember/40 bg-ember/10 text-ember mt-4 rounded-md border px-4 py-2 text-sm">
      Data tidak valid. Periksa kembali isian Anda.
    </p>
  );
}

export function PageHeader({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div>
      <h1 className="font-display text-4xl tracking-wide">{title}</h1>
      {description ? (
        <p className="text-bone/50 mt-2 text-sm">{description}</p>
      ) : null}
    </div>
  );
}

export function Card({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="bg-coal rounded-lg border border-white/10 p-6">
      <h2 className="font-display text-2xl tracking-wide">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}
