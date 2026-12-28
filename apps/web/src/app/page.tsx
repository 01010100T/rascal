import {
  artists,
  db,
  portfolioItems,
  services,
  testimonials,
} from "@rascal/db";
import { desc, eq } from "drizzle-orm";
import { BookingForm } from "@/components/booking-form";
import { HeroScene } from "@/components/hero-scene";

// Konten diambil dari database pada setiap request.
export const dynamic = "force-dynamic";

// URL app backoffice (apps/backoffice) — di production mis. https://admin.rascal.tattoo
const backofficeUrl =
  process.env.NEXT_PUBLIC_BACKOFFICE_URL ?? "http://localhost:3001";

const idr = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const marqueeItems = [
  "Blackwork",
  "Fine Line",
  "Japanese Traditional",
  "Geometric",
  "Cover Up",
  "Custom Design",
];

const portfolioGradients = [
  "from-red-950 via-coal to-ink",
  "from-neutral-800 via-red-950 to-ink",
  "from-coal via-neutral-900 to-red-950",
  "from-red-900/60 via-coal to-ink",
  "from-neutral-700 via-coal to-red-950",
  "from-coal via-red-950 to-neutral-900",
];

function SectionHeading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-10" data-reveal>
      <p className="text-ember mb-2 text-xs font-semibold tracking-[0.35em] uppercase">
        {kicker}
      </p>
      <h2 className="font-display text-4xl tracking-wide sm:text-5xl">
        {title}
      </h2>
    </div>
  );
}

export default function HomePage() {
  const artistRows = db
    .select()
    .from(artists)
    .where(eq(artists.active, true))
    .orderBy(artists.name)
    .all();

  const serviceRows = db
    .select()
    .from(services)
    .where(eq(services.active, true))
    .orderBy(services.priceMin)
    .all();

  const portfolioRows = db
    .select({ item: portfolioItems, artistName: artists.name })
    .from(portfolioItems)
    .leftJoin(artists, eq(portfolioItems.artistId, artists.id))
    .orderBy(desc(portfolioItems.id))
    .all();

  const testimonialRows = db
    .select()
    .from(testimonials)
    .where(eq(testimonials.approved, true))
    .orderBy(desc(testimonials.id))
    .all();

  return (
    <>
      {/* Header */}
      <header className="bg-ink/80 fixed inset-x-0 top-0 z-50 border-b border-white/10 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a className="font-display text-2xl tracking-[0.2em]" href="/">
            RASCAL<span className="text-ember">.</span>
          </a>
          <nav className="hidden items-center gap-6 text-sm md:flex">
            <a className="hover:text-ember transition" href="#artists">
              Artist
            </a>
            <a className="hover:text-ember transition" href="#services">
              Layanan
            </a>
            <a className="hover:text-ember transition" href="#portfolio">
              Portfolio
            </a>
            <a className="hover:text-ember transition" href="#testimonials">
              Testimoni
            </a>
            <a
              className="hover:border-ember hover:text-ember rounded-md border border-white/15 px-4 py-2 transition"
              href={backofficeUrl}
            >
              Backoffice
            </a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden">
        <HeroScene />
        <div className="from-ink/40 to-ink pointer-events-none absolute inset-0 bg-gradient-to-b via-transparent" />
        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
          <p
            className="text-ember mb-4 text-xs font-semibold tracking-[0.4em] uppercase"
            data-hero
          >
            Tattoo Studio — Jakarta
          </p>
          <h1
            className="font-display text-6xl leading-none tracking-wide sm:text-8xl"
            data-hero
          >
            INK YANG HIDUP
            <br />
            <span className="text-ember">SEUMUR HIDUP</span>
          </h1>
          <p className="text-bone/70 mx-auto mt-6 max-w-xl text-base" data-hero>
            Rascal Tattoo Studio mempertemukan seniman dan cerita. Setiap garis
            dikerjakan dengan presisi, steril, dan sepenuh hati.
          </p>
          <div
            className="mt-10 flex flex-wrap items-center justify-center gap-4"
            data-hero
          >
            <a
              className="bg-blood hover:bg-ember rounded-md px-8 py-3 font-semibold tracking-widest uppercase transition"
              href="#booking"
            >
              Booking Sesi
            </a>
            <a
              className="hover:border-ember hover:text-ember rounded-md border border-white/20 px-8 py-3 font-semibold tracking-widest uppercase transition"
              href="#portfolio"
            >
              Lihat Portfolio
            </a>
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="bg-coal overflow-hidden border-y border-white/10 py-4">
        <div className="animate-marquee flex w-max gap-10 whitespace-nowrap">
          {[0, 1].map((copy) => (
            <div className="flex gap-10" key={copy}>
              {marqueeItems.map((item) => (
                <span
                  className="font-display text-bone/60 text-xl tracking-[0.25em]"
                  key={item}
                >
                  {item} <span className="text-ember">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Artist */}
      <section
        className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24"
        id="artists"
      >
        <SectionHeading kicker="Tim Kami" title="ARTIS TATTOO" />
        <div className="grid gap-6 md:grid-cols-3">
          {artistRows.map((artist) => (
            <article
              className="bg-coal hover:border-ember/50 rounded-lg border border-white/10 p-6 transition"
              data-reveal
              key={artist.id}
            >
              <h3 className="font-display text-2xl tracking-wide">
                {artist.name}
              </h3>
              <p className="text-ember mt-1 text-xs font-semibold tracking-widest uppercase">
                {artist.specialty}
              </p>
              <p className="text-bone/70 mt-4 text-sm leading-relaxed">
                {artist.bio}
              </p>
              {artist.instagram ? (
                <p className="text-bone/50 mt-4 text-sm">{artist.instagram}</p>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      {/* Layanan */}
      <section
        className="bg-coal/50 border-y border-white/10 py-24"
        id="services"
      >
        <div className="mx-auto max-w-6xl scroll-mt-24 px-6">
          <SectionHeading kicker="Harga Transparan" title="LAYANAN & HARGA" />
          <div className="space-y-4">
            {serviceRows.map((service) => (
              <div
                className="bg-ink flex flex-col gap-2 rounded-lg border border-white/10 p-6 sm:flex-row sm:items-center sm:justify-between"
                data-reveal
                key={service.id}
              >
                <div>
                  <h3 className="font-display text-2xl tracking-wide">
                    {service.name}
                  </h3>
                  <p className="text-bone/60 mt-1 max-w-xl text-sm">
                    {service.description}
                  </p>
                  {service.durationMinutes ? (
                    <p className="text-bone/40 mt-2 text-xs tracking-widest uppercase">
                      ± {Math.round(service.durationMinutes / 60)} jam
                      pengerjaan
                    </p>
                  ) : null}
                </div>
                <p className="font-display text-ember shrink-0 text-2xl tracking-wide">
                  {idr.format(service.priceMin)} –{" "}
                  {idr.format(service.priceMax)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio */}
      <section
        className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24"
        id="portfolio"
      >
        <SectionHeading kicker="Karya Terpilih" title="PORTFOLIO" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {portfolioRows.map(({ item, artistName }, index) => (
            <figure
              className="group relative overflow-hidden rounded-lg border border-white/10"
              data-reveal
              key={item.id}
            >
              <div
                className={`flex h-72 items-end bg-gradient-to-br p-5 ${
                  item.imageUrl
                    ? ""
                    : portfolioGradients[index % portfolioGradients.length]
                }`}
                style={
                  item.imageUrl
                    ? {
                        backgroundImage: `linear-gradient(to top, rgba(10,9,8,0.85), transparent), url(${item.imageUrl})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }
                    : undefined
                }
              >
                <figcaption>
                  <p className="text-ember text-xs font-semibold tracking-widest uppercase">
                    {item.style || "Tattoo"}
                  </p>
                  <h3 className="font-display text-2xl tracking-wide">
                    {item.title}
                  </h3>
                  <p className="text-bone/60 text-sm">oleh {artistName}</p>
                </figcaption>
              </div>
            </figure>
          ))}
        </div>
      </section>

      {/* Testimoni */}
      <section
        className="bg-coal/50 border-y border-white/10 py-24"
        id="testimonials"
      >
        <div className="mx-auto max-w-6xl scroll-mt-24 px-6">
          <SectionHeading kicker="Kata Mereka" title="TESTIMONI" />
          <div className="grid gap-6 md:grid-cols-3">
            {testimonialRows.map((testimonial) => (
              <blockquote
                className="bg-ink rounded-lg border border-white/10 p-6"
                data-reveal
                key={testimonial.id}
              >
                <p className="text-ember">
                  {"★".repeat(testimonial.rating)}
                  <span className="text-bone/20">
                    {"★".repeat(5 - testimonial.rating)}
                  </span>
                </p>
                <p className="text-bone/80 mt-4 text-sm leading-relaxed">
                  “{testimonial.content}”
                </p>
                <footer className="text-bone/50 mt-4 text-xs font-semibold tracking-widest uppercase">
                  {testimonial.clientName}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Booking */}
      <section
        className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24"
        id="booking"
      >
        <SectionHeading kicker="Mulai Proyek Anda" title="BOOKING SESI" />
        <div className="grid gap-10 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-2" data-reveal>
            <div>
              <h3 className="font-display text-xl tracking-wide">Studio</h3>
              <p className="text-bone/70 mt-2 text-sm leading-relaxed">
                Jl. Kemang Raya No. 8
                <br />
                Jakarta Selatan 12730
              </p>
            </div>
            <div>
              <h3 className="font-display text-xl tracking-wide">Jam Buka</h3>
              <p className="text-bone/70 mt-2 text-sm leading-relaxed">
                Selasa – Minggu, 11.00 – 20.00
                <br />
                Senin tutup
              </p>
            </div>
            <div>
              <h3 className="font-display text-xl tracking-wide">Kontak</h3>
              <p className="text-bone/70 mt-2 text-sm leading-relaxed">
                halo@rascal.tattoo
                <br />
                +62 812 3456 7890
              </p>
            </div>
            <p className="border-ember/30 bg-coal text-bone/60 rounded-md border p-4 text-xs leading-relaxed">
              Konsultasi desain gratis. Deposit 30% diperlukan untuk mengunci
              jadwal dan akan diperhitungkan ke biaya akhir.
            </p>
          </div>
          <div className="lg:col-span-3" data-reveal>
            <BookingForm
              artists={artistRows.map((a) => ({ id: a.id, name: a.name }))}
              services={serviceRows.map((s) => ({ id: s.id, name: s.name }))}
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-coal border-t border-white/10 py-10">
        <div className="text-bone/50 mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm sm:flex-row">
          <p className="font-display text-bone text-lg tracking-[0.2em]">
            RASCAL<span className="text-ember">.</span> TATTOO STUDIO
          </p>
          <p>
            © {new Date().getFullYear()} Rascal Tattoo Studio. Semua karya
            dilindungi.
          </p>
          <a className="hover:text-ember transition" href={backofficeUrl}>
            Backoffice →
          </a>
        </div>
      </footer>
    </>
  );
}
