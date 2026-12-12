import type { Metadata } from "next";
import { Wix_Madefor_Display, Wix_Madefor_Text } from "next/font/google";
import { siteConfig } from "@/config/site.config";
import "./globals.css";

const wixDisplay = Wix_Madefor_Display({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-wix-display",
  display: "swap",
});

const wixText = Wix_Madefor_Text({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-wix-text",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${siteConfig.brand.name} | Portafolio White-Label`,
  description: siteConfig.brand.heroSubheadline,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      data-theme="dark"
      suppressHydrationWarning
      className={`${wixDisplay.variable} ${wixText.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
