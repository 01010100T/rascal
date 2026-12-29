"use client";

import { useEffect, useRef } from "react";
import { useAmbientMouse } from "@/lib/use-ambient-mouse";

/**
 * Judul gothic raksasa dengan paralaks halus mengikuti mouse.
 * Wrapper div membawa animasi masuk (scale + blur) agar tidak konflik
 * dengan transform paralaks di h1 — persis struktur reference.
 */
export function HeroTitle() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const mouse = useAmbientMouse();

  useEffect(() => {
    const el = titleRef.current;
    if (!el) {
      return;
    }

    // Paralaks hanya untuk pointer halus (mouse). Di perangkat sentuh,
    // touchmove menggeser teks dari tengah dan posisinya menetap setelah
    // jari diangkat — matikan agar hero selalu tepat di tengah.
    const coarseQuery = window.matchMedia("(pointer: coarse)");
    let raf = 0;
    const animate = () => {
      if (!coarseQuery.matches) {
        const { x, y } = mouse.current;
        const offsetX = (x / window.innerWidth - 0.5) * -18;
        const offsetY = (y / window.innerHeight - 0.5) * -12;
        el.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
      } else if (el.style.transform) {
        // Hapus transform secara instan (tanpa transisi) agar teks tidak
        // "meluncur" saat mode pointer berubah — mis. saat mengganti emulasi
        // device di DevTools dari desktop ke mobile.
        el.style.transition = "none";
        el.style.transform = "";
        el.getBoundingClientRect(); // flush style agar perubahan diproses tanpa transisi
        el.style.transition = "";
      }
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(raf);
  }, [mouse]);

  return (
    <div className="animate-gothic opacity-0">
      <h1
        className="font-gothic text-[min(22vw,13vh)] leading-none tracking-wide text-white/8 drop-shadow-[0_0_40px_rgba(255,255,255,0.03)] transition-transform duration-700 [text-orientation:upright] [writing-mode:vertical-rl] sm:text-[20vw] sm:[writing-mode:horizontal-tb] md:text-[18vw]"
        ref={titleRef}
      >
        Rascal
      </h1>
    </div>
  );
}
