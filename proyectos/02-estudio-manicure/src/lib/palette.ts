export type AtelierPaletteId =
  | "espresso"
  | "salvia"
  | "rosa-antigua"
  | "arcilla-rosa"
  | "higo-seda";

export interface AtelierPaletteOption {
  id: AtelierPaletteId;
  label: string;
  shortLabel: string;
  group: "base" | "rosa";
  swatchBg: string;
  swatchAccent: string;
  spotlightHex: string;
}

export const ESPRESSO_PALETTE: AtelierPaletteOption = {
  id: "espresso",
  label: "Espresso",
  shortLabel: "Espresso",
  group: "base",
  swatchBg: "#17120F",
  swatchAccent: "#D6B994",
  spotlightHex: "#D6B994",
};

export const ATELIER_PALETTES: readonly AtelierPaletteOption[] = [
  ESPRESSO_PALETTE,
  {
    id: "salvia",
    label: "Salvia",
    shortLabel: "Salvia",
    group: "base",
    swatchBg: "#262E29",
    swatchAccent: "#D1DCD0",
    spotlightHex: "#CBD5C8",
  },
  {
    id: "rosa-antigua",
    label: "Rosa Antigua",
    shortLabel: "Rosa Ant.",
    group: "rosa",
    swatchBg: "#2B1F22",
    swatchAccent: "#DFC2C0",
    spotlightHex: "#DFC2C0",
  },
  {
    id: "arcilla-rosa",
    label: "Arcilla Rosa",
    shortLabel: "Arcilla",
    group: "rosa",
    swatchBg: "#2A1E1B",
    swatchAccent: "#E4C3B7",
    spotlightHex: "#E4C3B7",
  },
  {
    id: "higo-seda",
    label: "Higo & Seda",
    shortLabel: "Higo",
    group: "rosa",
    swatchBg: "#24171D",
    swatchAccent: "#E2C6CC",
    spotlightHex: "#E2C6CC",
  },
] as const;

export const DEFAULT_PALETTE: AtelierPaletteId = "rosa-antigua";
export const PALETTE_STORAGE_KEY = "atelier-nude-palette-v2";

export function isAtelierPalette(value: string | null): value is AtelierPaletteId {
  return (
    value === "espresso" ||
    value === "salvia" ||
    value === "rosa-antigua" ||
    value === "arcilla-rosa" ||
    value === "higo-seda"
  );
}

export function getPaletteOption(id: AtelierPaletteId): AtelierPaletteOption {
  return ATELIER_PALETTES.find((item) => item.id === id) ?? ESPRESSO_PALETTE;
}
