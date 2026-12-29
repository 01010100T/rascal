"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const SUCCESS_TIMEOUT_MS = 1800;

/**
 * Tombol "BOOK A VISIT" + modal booking. Saat ini UI-only mengikuti reference
 * (pesan sukses lalu auto-close) — penyambungan ke REST API menyusul saat
 * endpoint booking diperintahkan.
 */
export function BookVisit() {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setSent(false);
  }, []);

  // Tutup dengan tombol Escape selama modal terbuka.
  useEffect(() => {
    if (!open) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  // Bersihkan timer saat unmount.
  useEffect(
    () => () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    },
    []
  );

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.currentTarget.reset();
    setSent(true);
    timerRef.current = setTimeout(close, SUCCESS_TIMEOUT_MS);
  };

  const inputClass =
    "w-full rounded-lg border border-neutral-800 bg-neutral-900 px-4 py-2.5 text-xs text-white placeholder-neutral-500 transition focus:border-neutral-500 focus:outline-none";

  return (
    <>
      <button
        className="group flex cursor-pointer items-center gap-1.5 text-neutral-300 transition hover:text-white"
        onClick={() => setOpen(true)}
        type="button"
      >
        <span>BOOK A VISIT</span>
        <svg
          aria-hidden="true"
          className="h-3 w-3 transform transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          viewBox="0 0 24 24"
        >
          <path
            d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open ? (
        // biome-ignore lint/a11y/noStaticElementInteractions: backdrop klik-untuk-tutup disengaja (mengikuti reference); jalur keyboard tetap ada via Escape & tombol close
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              close();
            }
          }}
          role="presentation"
        >
          <div
            aria-label="Book a Private Visit"
            aria-modal="true"
            className="w-full max-w-md rounded-xl border border-neutral-800 bg-[#0d0d0d] p-6 shadow-2xl sm:p-8"
            role="dialog"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-medium tracking-wide text-white">
                Book a Private Visit
              </h3>
              <button
                aria-label="Close"
                className="p-1 text-neutral-500 transition hover:text-white"
                onClick={close}
                type="button"
              >
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M6 18L18 6M6 6l12 12"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
            <p className="mb-6 text-xs leading-relaxed text-neutral-400">
              Reserve your consultation at Rascal Studio. Our artists will reach
              out to confirm your session.
            </p>
            <form className="flex flex-col gap-4" onSubmit={onSubmit}>
              <input
                aria-label="Your Name"
                className={inputClass}
                placeholder="Your Name"
                required
                type="text"
              />
              <input
                aria-label="Email Address"
                className={inputClass}
                placeholder="Email Address"
                required
                type="email"
              />
              <button
                className="mt-2 w-full rounded-lg bg-white py-3 text-xs font-medium tracking-[0.15em] text-black uppercase transition hover:bg-neutral-200"
                type="submit"
              >
                Request Appointment
              </button>
            </form>
            {sent ? (
              <p className="mt-4 text-center text-xs text-emerald-400">
                Thank you. We will contact you shortly.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
