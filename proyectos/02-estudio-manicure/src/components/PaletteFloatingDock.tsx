"use client";

import { ATELIER_PALETTES, type AtelierPaletteId } from "@/lib/palette";

interface PaletteFloatingDockProps {
  palette: AtelierPaletteId;
  onChangePalette: (palette: AtelierPaletteId) => void;
}

export function PaletteFloatingDock({
  palette,
  onChangePalette,
}: PaletteFloatingDockProps) {
  const basePalettes = ATELIER_PALETTES.filter((item) => item.group === "base");
  const rosePalettes = ATELIER_PALETTES.filter((item) => item.group === "rosa");

  return (
    <aside
      aria-label="Selector flotante de paletas de prueba"
      className="fixed bottom-[74px] left-1/2 z-40 -translate-x-1/2 md:bottom-5 md:left-5 md:translate-x-0"
    >
      <div
        role="group"
        aria-label="Cambiar paleta de color"
        className="floating-palette-dock flex items-center gap-1"
      >
        {/* Base palettes: Espresso & Salvia */}
        {basePalettes.map((item) => {
          const active = palette === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangePalette(item.id)}
              aria-pressed={active}
              title={item.label}
              className={`palette-btn ${active ? "palette-btn--active" : ""}`}
            >
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/30"
                style={{
                  background: `linear-gradient(135deg, ${item.swatchBg} 50%, ${item.swatchAccent} 50%)`,
                }}
              />
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          );
        })}

        <span
          aria-hidden="true"
          className="mx-1 h-4 w-px shrink-0 bg-[var(--color-dark-rule-strong)]"
        />

        {/* 3 Rose editorial variants */}
        {rosePalettes.map((item) => {
          const active = palette === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangePalette(item.id)}
              aria-pressed={active}
              title={item.label}
              className={`palette-btn ${active ? "palette-btn--active" : ""}`}
            >
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/30"
                style={{
                  background: `linear-gradient(135deg, ${item.swatchBg} 50%, ${item.swatchAccent} 50%)`,
                }}
              />
              <span className="hidden lg:inline">{item.label}</span>
              <span className="hidden sm:inline lg:hidden">{item.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
