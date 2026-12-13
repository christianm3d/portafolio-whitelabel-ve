"use client";

import { Calendar } from "lucide-react";
import { siteConfig } from "@/config/site.config";
import { ATELIER_PALETTES, type AtelierPaletteId } from "@/lib/palette";

interface NavbarProps {
  palette: AtelierPaletteId;
  onChangePalette: (palette: AtelierPaletteId) => void;
}

export function Navbar({ palette, onChangePalette }: NavbarProps) {
  return (
    <header className="editorial-header sticky top-0 z-40">
      <div className="atelier-container grid min-h-[76px] grid-cols-[1fr_auto_1fr] items-center gap-3 py-3">
        {/* Left: Editorial numbered links (desktop) / compact palette switcher (mobile) */}
        <div className="flex items-center justify-start">
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-6 lg:flex"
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

          {/* Compact swatch switcher visible on mobile/tablet left slot */}
          <div
            role="group"
            aria-label="Cambiar paleta de colores"
            className="palette-switcher lg:hidden"
          >
            {ATELIER_PALETTES.map((item) => {
              const active = palette === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangePalette(item.id)}
                  aria-pressed={active}
                  aria-label={`Paleta ${item.label} (${item.reference})`}
                  title={`${item.label} · ${item.reference}`}
                  className={`palette-btn px-2 ${active ? "palette-btn--active" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 rounded-full border border-white/30"
                    style={{
                      background: `linear-gradient(135deg, ${item.swatchBg} 50%, ${item.swatchAccent} 50%)`,
                    }}
                  />
                </button>
              );
            })}
          </div>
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

        {/* Right: Palette Switcher (desktop) + Primary CTA */}
        <div className="flex items-center justify-end gap-3">
          <div
            role="group"
            aria-label="Cambiar paleta de colores"
            className="palette-switcher hidden lg:inline-flex"
          >
            {ATELIER_PALETTES.map((item) => {
              const active = palette === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangePalette(item.id)}
                  aria-pressed={active}
                  title={`${item.label} (${item.reference})`}
                  className={`palette-btn ${active ? "palette-btn--active" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 rounded-full border border-white/30"
                    style={{
                      background: `linear-gradient(135deg, ${item.swatchBg} 50%, ${item.swatchAccent} 50%)`,
                    }}
                  />
                  <span className="hidden xl:inline">{item.label}</span>
                </button>
              );
            })}
          </div>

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
