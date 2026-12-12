import type { ManicureSiteConfig, NailLength } from "@/config/site.config";
import type { QuoteInput } from "@/lib/pricing";

/**
 * Positive-only duration delta for length upgrades.
 */
export function calculateLengthDeltaMin(
  selectedLength: NailLength,
  includedLength: NailLength,
  config: Pick<ManicureSiteConfig, "lengthSurcharges">,
): number {
  const selectedExtra = config.lengthSurcharges[selectedLength].extraMin;
  const includedExtra = config.lengthSurcharges[includedLength].extraMin;
  return Math.max(0, selectedExtra - includedExtra);
}

/**
 * Computes realistic studio chair duration in minutes without double-counting
 * effects already included in design.includedAddonIds or included length.
 */
export function calculateQuoteDurationMin(
  input: QuoteInput,
  config: Pick<ManicureSiteConfig, "lengthSurcharges" | "addons">,
): number {
  const includedAddonIds = input.design?.includedAddonIds ?? [];
  const baseMin = input.design
    ? input.design.durationMin
    : (input.baseService?.durationMin ?? 0);

  const includedLength: NailLength = input.design ? input.design.lengthIncluded : "S";
  const lengthDeltaMin = calculateLengthDeltaMin(input.selectedLength, includedLength, config);

  const uniqueSelectedIds = Array.from(new Set(input.selectedAddonIds));
  let addonsMin = 0;

  for (const id of uniqueSelectedIds) {
    if (includedAddonIds.includes(id)) continue;
    const addon = config.addons.find((a) => a.id === id);
    if (!addon) continue;
    if (addon.perNail) {
      const qty = Math.max(1, Math.min(10, Math.floor(input.nailArtCount ?? 2)));
      addonsMin += addon.durationMin * qty;
    } else {
      addonsMin += addon.durationMin;
    }
  }

  return baseMin + lengthDeltaMin + addonsMin;
}

export function formatDurationEs(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;

  if (hours === 0) {
    return `${mins} min`;
  }
  if (mins === 0) {
    return `${hours} h`;
  }
  return `${hours} h ${mins} min`;
}
