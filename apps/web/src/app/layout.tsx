import type { Metadata } from "next";
import { Bebas_Neue, Inter, UnifrakturMaguntia } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/motion-provider";

const bebas = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas",
});

const fraktur = UnifrakturMaguntia({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-fraktur",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "Rascal Tattoo Studio — Ink yang Hidup Seumur Hidup",
    template: "%s — Rascal Tattoo Studio",
  },
  description:
    "Studio tattoo di Jakarta dengan spesialisasi blackwork, fine line, dan Japanese traditional. Booking sesi konsultasi gratis.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      className={`${bebas.variable} ${fraktur.variable} ${inter.variable}`}
      lang="id"
    >
      <body className="bg-ink text-bone font-sans antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
