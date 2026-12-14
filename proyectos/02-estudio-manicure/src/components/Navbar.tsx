"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Calendar, Check } from "lucide-react";
import { siteConfig } from "@/config/site.config";
import {
  ATELIER_PALETTES,
  getPaletteOption,
  type AtelierBgMode,
  type AtelierPaletteId,
} from "@/lib/palette";

interface NavbarProps {
  palette: AtelierPaletteId;
  onChangePalette: (palette: AtelierPaletteId) => void;
  bgMode: AtelierBgMode;
  onChangeBgMode: (mode: AtelierBgMode) => void;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function Navbar({
  palette,
  onChangePalette,
  bgMode,
  onChangeBgMode,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const active = getPaletteOption(palette);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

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

        {/* Right: Quiet circular palette swatch trigger + Primary CTA */}
        <div className="flex items-center justify-end gap-2.5">
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label={`Cambiar paleta de color (actual: ${active.label})`}
              title={`Paleta: ${active.label}`}
              className="palette-trigger-btn"
            >
              <span
                aria-hidden="true"
                className="h-4 w-4 rounded-full border border-white/35"
                style={{
                  background: `linear-gradient(135deg, ${active.swatchBg} 50%, ${active.swatchAccent} 50%)`,
                }}
              />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  role="menu"
                  aria-label="Seleccionar paleta editorial"
                  initial={{ opacity: 0, y: -4, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.96 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className="palette-menu absolute right-0 mt-2 w-52 origin-top-right p-2"
                >
                  <p className="px-2 pb-1 text-[0.6875rem] font-medium text-[var(--color-taupe-muted)]">
                    Paleta editorial
                  </p>
                  {ATELIER_PALETTES.map((item) => {
                    const isSelected = palette === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={isSelected}
                        onClick={() => onChangePalette(item.id)}
                        className={`palette-menu-item ${
                          isSelected ? "palette-menu-item--active" : ""
                        }`}
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/30"
                            style={{
                              background: `linear-gradient(135deg, ${item.swatchBg} 50%, ${item.swatchAccent} 50%)`,
                            }}
                          />
                          <span>{item.label}</span>
                        </span>
                        {isSelected && (
                          <Check
                            className="h-3.5 w-3.5 shrink-0 text-[var(--color-champagne)]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}

                  <div className="my-2 border-t border-[var(--color-dark-rule)]" />

                  <p className="px-2 pb-1.5 text-[0.6875rem] font-medium text-[var(--color-taupe-muted)]">
                    Fondo (comparación)
                  </p>
                  <div
                    role="group"
                    aria-label="Comparar tipo de fondo"
                    className="bg-mode-seg"
                  >
                    <button
                      type="button"
                      onClick={() => onChangeBgMode("solid")}
                      aria-pressed={bgMode === "solid"}
                      className={`bg-mode-btn ${bgMode === "solid" ? "bg-mode-btn--active" : ""}`}
                    >
                      Sólido
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeBgMode("freeform")}
                      aria-pressed={bgMode === "freeform"}
                      className={`bg-mode-btn ${bgMode === "freeform" ? "bg-mode-btn--active" : ""}`}
                    >
                      Forma libre
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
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
