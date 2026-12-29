"use client";

import { useEffect, useRef } from "react";

export interface AmbientMouse {
  x: number;
  y: number;
}

/**
 * Posisi mouse yang di-lerp halus (faktor 0.05 per frame), dengan listener
 * mousemove + touchmove. Dipakai bersama oleh kanvas atmosfer (kabut & debu)
 * dan judul hero (paralaks) agar keduanya berbagi satu sumber gerak.
 */
export function useAmbientMouse() {
  const ref = useRef<AmbientMouse>({ x: 0, y: 0 });

  useEffect(() => {
    const mouse = ref.current;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    mouse.x = targetX;
    mouse.y = targetY;

    let raf = 0;
    const tick = () => {
      mouse.x += (targetX - mouse.x) * 0.05;
      mouse.y += (targetY - mouse.y) * 0.05;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        targetX = e.touches[0].clientX;
        targetY = e.touches[0].clientY;
      }
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  return ref;
}
