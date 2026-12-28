"use client";

import dynamic from "next/dynamic";

// three.js membutuhkan window — jangan render di server.
const Scene = dynamic(() => import("./scene"), { ssr: false });

export function HeroScene() {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <Scene />
    </div>
  );
}
