"use client";

import { useEffect, useState } from "react";

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/** Jam live studio (Asia/Jakarta, UTC+07:00) — di-update tiap detik. */
export function LiveClock() {
  // Null saat SSR/first render agar tidak ada hydration mismatch.
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const update = () => setTime(timeFormatter.format(new Date()));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="text-[9px] tracking-[0.12em] text-neutral-500 sm:text-[10px]">
      {time ?? "--:--:--"} UTC+07:00
    </span>
  );
}
