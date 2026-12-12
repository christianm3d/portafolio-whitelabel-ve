import type {
  AddonItem,
  BaseServiceItem,
  LookbookItem,
  ManicureSiteConfig,
  NailLength,
} from "@/config/site.config";

export const BCV_UNAVAILABLE_LABEL = "Tasa BCV sujeta a verificación";

export interface BcvRateResult {
  rate: number | null;
  updatedAt: string | null;
  source: string | null;
}

export interface QuoteInput {
  design?: LookbookItem | null;
  baseService?: BaseServiceItem | null;
  selectedLength: NailLength;
  selectedAddonIds: string[];
  nailArtCount?: number;
}

export interface QuoteBreakdown {
  baseUsd: number;
  lengthDeltaUsd: number;
  addonsUsd: number;
  totalUsd: number;
  depositUsd: number;
  totalVes: number | null;
  depositVes: number | null;
  includedAddonIds: string[];
}

function roundToTwo(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Safely converts USD to Bolivares using a verified BCV rate.
 * Returns null if rate is unavailable or invalid (never uses a stale numeric fallback).
 */
export function convertUsdToVes(
  priceUsd: number,
  bcvRate: number | null | undefined,
): number | null {
  if (typeof bcvRate !== "number" || !Number.isFinite(bcvRate) || bcvRate <= 0) {
    return null;
  }
  if (!Number.isFinite(priceUsd) || priceUsd < 0) {
    return null;
  }
  const cents = Math.round(priceUsd * 100);
  return roundToTwo((cents * bcvRate) / 100);
}

export function formatUsd(amount: number): string {
  const rounded = roundToTwo(amount);
  return Number.isInteger(rounded) ? `$${rounded}` : `$${rounded.toFixed(2)}`;
}

export function formatVes(amount: number): string {
  const rounded = roundToTwo(amount);
  const formatted = new Intl.NumberFormat("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rounded);
  return `Bs. ${formatted}`;
}

export function formatPriceSummary(
  priceUsd: number,
  bcvRate: number | null | undefined,
): string {
  const usd = formatUsd(priceUsd);
  const ves = convertUsdToVes(priceUsd, bcvRate);
  if (ves === null) {
    return `${usd} (${BCV_UNAVAILABLE_LABEL})`;
  }
  return `${usd} / ${formatVes(ves)} BCV`;
}

/**
 * Positive-only length surcharge delta:
 * If a Lookbook design already includes length M ($4), choosing S or M adds $0,
 * and upgrading to L ($8) charges only the $4 difference.
 */
export function calculateLengthDeltaUsd(
  selectedLength: NailLength,
  includedLength: NailLength,
  config: Pick<ManicureSiteConfig, "lengthSurcharges">,
): number {
  const selectedExtra = config.lengthSurcharges[selectedLength].extraUsd;
  const includedExtra = config.lengthSurcharges[includedLength].extraUsd;
  return Math.max(0, selectedExtra - includedExtra);
}

/**
 * Computes effective price of a single addon taking design.includedAddonIds into account.
 */
export function getEffectiveAddonPriceUsd(
  addon: AddonItem,
  includedAddonIds: string[],
  nailArtCount = 1,
): number {
  if (includedAddonIds.includes(addon.id)) {
    return 0;
  }
  if (addon.perNail) {
    const qty = Math.max(1, Math.min(10, Math.floor(nailArtCount)));
    return roundToTwo(addon.priceUsd * qty);
  }
  return roundToTwo(addon.priceUsd);
}

/**
 * Full transparent quote calculator without double charging included effects or length,
 * and with deposit safely capped at totalUsd via Math.min(deposit, total).
 */
export function calculateQuote(
  input: QuoteInput,
  config: Pick<ManicureSiteConfig, "lengthSurcharges" | "addons" | "policies">,
  bcvRate?: number | null,
): QuoteBreakdown {
  const includedAddonIds = input.design?.includedAddonIds ?? [];
  const baseUsd = input.design
    ? input.design.basePriceUsd
    : (input.baseService?.priceUsd ?? 0);

  const includedLength: NailLength = input.design ? input.design.lengthIncluded : "S";
  const lengthDeltaUsd = calculateLengthDeltaUsd(input.selectedLength, includedLength, config);

  const uniqueSelectedIds = Array.from(new Set(input.selectedAddonIds));
  let addonsCents = 0;

  for (const id of uniqueSelectedIds) {
    const addon = config.addons.find((a) => a.id === id);
    if (!addon) continue;
    const effective = getEffectiveAddonPriceUsd(addon, includedAddonIds, input.nailArtCount ?? 2);
    addonsCents += Math.round(effective * 100);
  }

  const totalCents = Math.round(baseUsd * 100) + Math.round(lengthDeltaUsd * 100) + addonsCents;
  const totalUsd = roundToTwo(totalCents / 100);

  const rawDeposit =
    config.policies.depositType === "percent"
      ? roundToTwo((totalCents * config.policies.depositValue) / 10000)
      : config.policies.depositValue;

  const depositUsd = roundToTwo(Math.min(Math.max(0, rawDeposit), totalUsd));

  return {
    baseUsd: roundToTwo(baseUsd),
    lengthDeltaUsd: roundToTwo(lengthDeltaUsd),
    addonsUsd: roundToTwo(addonsCents / 100),
    totalUsd,
    depositUsd,
    totalVes: convertUsdToVes(totalUsd, bcvRate),
    depositVes: convertUsdToVes(depositUsd, bcvRate),
    includedAddonIds,
  };
}
