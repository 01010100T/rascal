import Link from "next/link";
import { redirect } from "next/navigation";
import { logoutAction } from "@/lib/actions";
import { getSession } from "@/lib/auth";

const navItems = [
  { href: "/backoffice", label: "Ringkasan" },
  { href: "/backoffice/bookings", label: "Booking" },
  { href: "/backoffice/artists", label: "Artist" },
  { href: "/backoffice/services", label: "Layanan" },
  { href: "/backoffice/portfolio", label: "Portfolio" },
  { href: "/backoffice/testimonials", label: "Testimoni" },
];

export default async function BackofficeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/backoffice/login");
  }

  return (
    <div className="min-h-screen lg:flex">
      <aside className="bg-coal border-b border-white/10 p-6 lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0">
        <p className="font-display text-2xl tracking-[0.2em]">
          RASCAL<span className="text-ember">.</span>
        </p>
        <p className="text-bone/40 mt-1 text-xs tracking-widest uppercase">
          Backoffice
        </p>

        <nav className="mt-8 flex flex-wrap gap-1 lg:flex-col">
          {navItems.map((item) => (
            <Link
              className="text-bone/70 hover:bg-ink hover:text-ember rounded-md px-3 py-2 text-sm transition"
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-8 border-t border-white/10 pt-6">
          <p className="text-bone/70 text-sm">{session.email}</p>
          <p className="text-bone/40 text-xs tracking-widest uppercase">
            {session.role}
          </p>
          <form action={logoutAction} className="mt-4">
            <button
              className="text-bone/50 hover:text-ember text-sm transition"
              type="submit"
            >
              Keluar →
            </button>
          </form>
          <Link
            className="text-bone/50 hover:text-ember mt-2 inline-block text-sm transition"
            href="/"
          >
            ← Lihat situs
          </Link>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-6 lg:p-10">{children}</main>
    </div>
  );
}
