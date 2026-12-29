import { BookVisit } from "@/components/book-visit";
import { HeroTitle } from "@/components/hero-title";
import { LiveClock } from "@/components/live-clock";
import { StudioBackground } from "@/components/studio-background";

/**
 * Single-screen hero studio — diadaptasi dari .cache/reference-web.html
 * ke stack project (Next.js App Router + Tailwind 4 + next/font).
 * Brand & copy diadaptasi ke Rascal; struktur, layout, dan interaksi
 * mengikuti reference + spec atmosfer (WebGL shader: kabut FBM murni,
 * motes debu, grain & vignette, parallax mouse).
 * Semua styling via utility Tailwind.
 *
 * Catatan: elemen ber-animasi masuk diberi `opacity-0` sebagai state awal
 * agar tetap tersembunyi selama delay animasi (fill-mode forwards
 * mengambil alih setelah animasi selesai).
 */
export default function Page() {
  return (
    <div className="relative h-full w-full">
      {/* Entrance curtain: layar hitam memudar 1,8s saat load */}
      <div
        aria-hidden="true"
        className="animate-curtain pointer-events-none fixed inset-0 z-50 bg-black"
      />

      {/* Latar atmosfer: WebGL shader — kabut FBM murni tengah layar + debu + grain/vignette */}
      <StudioBackground />

      {/* Main UI layer */}
      <div className="relative z-20 flex h-full w-full flex-col justify-between p-6 sm:p-10 md:p-12">
        {/* Top navigation bar */}
        <header className="animate-nav flex w-full items-start justify-between text-[10px] tracking-[0.15em] uppercase opacity-0 sm:text-xs">
          {/* Brand & jam live */}
          <div className="flex flex-col gap-1">
            <a
              className="text-xs font-medium tracking-[0.2em] text-white transition hover:opacity-80 sm:text-sm"
              href="/"
            >
              RASCAL STUDIO
            </a>
            <LiveClock />
          </div>

          {/* Nav tengah (hidden di mobile kecil, tampil md+) */}
          <nav className="hidden items-start gap-12 text-neutral-400 md:flex lg:gap-20">
            <div className="flex flex-col gap-1.5">
              <a className="transition hover:text-white" href="#about">
                ABOUT US
              </a>
              <a className="transition hover:text-white" href="#projects">
                PROJECTS
              </a>
            </div>
            <div className="flex flex-col gap-1.5">
              <a className="transition hover:text-white" href="#artist">
                ARTIST
              </a>
              <a className="transition hover:text-white" href="#studio">
                STUDIO
              </a>
            </div>
            <div className="flex flex-col gap-1.5">
              <a className="transition hover:text-white" href="#lab">
                LAB
              </a>
            </div>
          </nav>

          {/* CTA kanan atas */}
          <BookVisit />
        </header>

        {/* Centerpiece: tipografi gothic raksasa */}
        <main className="pointer-events-none flex flex-1 items-center justify-center">
          <HeroTitle />
        </main>

        {/* Footer area bawah */}
        <footer className="flex w-full flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          {/* Konten kiri bawah */}
          <div className="flex max-w-xs flex-col gap-2 sm:max-w-sm sm:gap-3">
            <span className="animate-footer-1 text-[10px] tracking-wide text-neutral-400 opacity-0 sm:text-[11px]">
              Ink, Emotion & Eternal Stories
            </span>
            <h2 className="animate-footer-2 text-xl leading-snug font-normal tracking-tight text-neutral-100 opacity-0 sm:text-2xl md:text-[26px]">
              Where Shadows Become Art
            </h2>
            <p className="animate-footer-3 max-w-57.5 pt-1 text-[11px] leading-relaxed text-neutral-500 opacity-0 sm:pt-3 sm:text-xs">
              Welcome to Rascal Studio, where ink becomes a story beyond the
              skin.
            </p>
          </div>

          {/* Indikator scroll kanan bawah */}
          <div className="animate-scroll flex w-full items-center justify-end gap-4 self-end opacity-0 sm:w-auto sm:gap-6">
            <div className="animate-pulse-line h-px w-24 bg-linear-to-r from-neutral-400/70 via-neutral-700/40 to-transparent sm:w-44" />
            <div className="flex items-center gap-2.5 text-[9px] tracking-[0.18em] whitespace-nowrap text-neutral-400 uppercase sm:text-[10px]">
              <span>KEEP SCROLLING</span>
              <svg
                aria-hidden="true"
                className="h-3.5 w-3.5 text-neutral-300"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.2}
                viewBox="0 0 24 24"
              >
                <path
                  d="M6 18L18 6M6 6l12 12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
