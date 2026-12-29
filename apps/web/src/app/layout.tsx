import type { Metadata } from "next";
import { Inter, UnifrakturMaguntia } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const gothic = UnifrakturMaguntia({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-gothic",
});

export const metadata: Metadata = {
  title: "Rascal Tattoo Studio — Art Born from Darkness",
  description: "Welcome to Rascal, where ink tells a story beyond the skin.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html className={`${inter.variable} ${gothic.variable}`} lang="en">
      <body className="h-screen overflow-hidden font-sans text-[#e5e5e5] antialiased select-none">
        {children}
      </body>
    </html>
  );
}
