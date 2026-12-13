export type AtelierPaletteId = "espresso" | "rosa-antigua" | "salvia";

export interface AtelierPaletteOption {
  id: AtelierPaletteId;
  label: string;
  swatchBg: string;
  swatchAccent: string;
  spotlightHex: string;
}

export const ROSA_ANTIGUA_PALETTE: AtelierPaletteOption = {
  id: "rosa-antigua",
  label: "Rosa Antigua",
  swatchBg: "#2B1F22",
  swatchAccent: "#DFC2C0",
  spotlightHex: "#DFC2C0",
};

export const ATELIER_PALETTES: readonly AtelierPaletteOption[] = [
  {
    id: "espresso",
    label: "Espresso",
    swatchBg: "#17120F",
    swatchAccent: "#D6B994",
    spotlightHex: "#D6B994",
  },
  ROSA_ANTIGUA_PALETTE,
  {
    id: "salvia",
    label: "Salvia",
    swatchBg: "#262E29",
    swatchAccent: "#D1DCD0",
    spotlightHex: "#CBD5C8",
  },
] as const;

export const DEFAULT_PALETTE: AtelierPaletteId = "rosa-antigua";
export const PALETTE_STORAGE_KEY = "atelier-nude-palette-v3";

export function isAtelierPalette(value: string | null): value is AtelierPaletteId {
  return value === "espresso" || value === "rosa-antigua" || value === "salvia";
}

export function getPaletteOption(id: AtelierPaletteId): AtelierPaletteOption {
  return ATELIER_PALETTES.find((item) => item.id === id) ?? ROSA_ANTIGUA_PALETTE;
}
