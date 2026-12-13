export type AtelierPaletteId = "espresso" | "taupe" | "salvia";

export interface AtelierPaletteOption {
  id: AtelierPaletteId;
  label: string;
  reference: string;
  swatchBg: string;
  swatchAccent: string;
  spotlightHex: string;
}

export const ESPRESSO_PALETTE: AtelierPaletteOption = {
  id: "espresso",
  label: "Espresso",
  reference: "N99°",
  swatchBg: "#1A1410",
  swatchAccent: "#D6B994",
  spotlightHex: "#D6B994",
};

export const ATELIER_PALETTES: readonly AtelierPaletteOption[] = [
  ESPRESSO_PALETTE,
  {
    id: "taupe",
    label: "Taupe",
    reference: "Nailtastic",
    swatchBg: "#2E2A24",
    swatchAccent: "#DDD2C0",
    spotlightHex: "#DDD2C0",
  },
  {
    id: "salvia",
    label: "Salvia",
    reference: "The Nail Bar",
    swatchBg: "#49544C",
    swatchAccent: "#D1DCD0",
    spotlightHex: "#CBD5C8",
  },
] as const;

export const DEFAULT_PALETTE: AtelierPaletteId = "espresso";
export const PALETTE_STORAGE_KEY = "atelier-nude-palette";

export function isAtelierPalette(value: string | null): value is AtelierPaletteId {
  return value === "espresso" || value === "taupe" || value === "salvia";
}

export function getPaletteOption(id: AtelierPaletteId): AtelierPaletteOption {
  return ATELIER_PALETTES.find((item) => item.id === id) ?? ESPRESSO_PALETTE;
}
