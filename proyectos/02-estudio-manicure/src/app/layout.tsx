import type { Metadata } from "next";
import { Funnel_Display, Funnel_Sans } from "next/font/google";
import { siteConfig } from "@/config/site.config";
import "./globals.css";

const funnelDisplay = Funnel_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-funnel-display",
  display: "swap",
});

const funnelSans = Funnel_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-funnel-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${siteConfig.brand.name} | Estudio de uñas en ${siteConfig.brand.city}`,
  description: siteConfig.brand.heroSubheadline,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${funnelDisplay.variable} ${funnelSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
