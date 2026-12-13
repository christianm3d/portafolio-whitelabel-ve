"use client";

import { Calendar } from "lucide-react";
import { siteConfig } from "@/config/site.config";

export function Navbar() {
  return (
    <header className="editorial-header sticky top-0 z-40">
      <div className="atelier-container grid min-h-[76px] grid-cols-[1fr_auto_1fr] items-center gap-3 py-3">
        {/* Left: Editorial numbered links */}
        <div className="flex items-center justify-start">
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-6 md:flex"
          >
            <a href="#catalogo" className="editorial-nav-link">
              <span className="tabular-nums text-[var(--color-champagne)]">01</span>
              <span>Catálogo</span>
            </a>
            <a href="#cotizar" className="editorial-nav-link">
              <span className="tabular-nums text-[var(--color-champagne)]">02</span>
              <span>Cotizador</span>
            </a>
            <a href="#estudio" className="editorial-nav-link">
              <span className="tabular-nums text-[var(--color-champagne)]">03</span>
              <span>Estudio</span>
            </a>
          </nav>
        </div>

        {/* Center: Editorial Luxury Centered Brand */}
        <a
          href="#inicio"
          className="flex flex-col items-center text-center focus-visible:rounded-xl"
          aria-label={siteConfig.brand.name}
        >
          <span className="brand-wordmark text-[1.75rem] text-[var(--color-cream-ink)] sm:text-[2rem]">
            Atelier
          </span>
          <span className="brand-submark mt-0.5 hidden sm:block">Nude Nail Studio</span>
        </a>

        {/* Right: Primary CTA */}
        <div className="flex items-center justify-end">
          <a
            href="#cotizar"
            className="btn-champagne min-h-[40px] px-4 text-[0.8125rem] sm:px-5 sm:text-[0.875rem]"
          >
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Reservar</span>
          </a>
        </div>
      </div>
    </header>
  );
}
