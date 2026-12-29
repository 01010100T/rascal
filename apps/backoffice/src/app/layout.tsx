import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "Rascal Backoffice",
    template: "%s — Rascal Backoffice",
  },
  description: "Panel administrasi Rascal Tattoo Studio.",
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html className={inter.variable} lang="id">
      <body className="bg-ink text-bone font-sans antialiased">{children}</body>
    </html>
  );
}
