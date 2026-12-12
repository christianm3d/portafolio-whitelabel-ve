import type { DentalService } from "@/config/site.config";

export const BCV_UNAVAILABLE_LABEL = "Tasa BCV sujeta a verificación";

export interface ClinicInstallmentPlan {
  initialUsd: number;
  installmentCount: number;
  perInstallmentUsd: number;
}

export interface BcvRateResult {
  rate: number | null;
  updatedAt: string | null;
  source: string | null;
}

function roundToTwoDecimals(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Safely converts USD to Bolivares using a verified BCV rate.
 * Returns null if the rate is missing or invalid (never uses a stale hardcoded fallback).
 */
export function convertUsdToVes(priceUsd: number, bcvRate: number | null | undefined): number | null {
  if (typeof bcvRate !== "number" || !Number.isFinite(bcvRate) || bcvRate <= 0) {
    return null;
  }
  if (!Number.isFinite(priceUsd) || priceUsd < 0) {
    return null;
  }
  const usdCents = Math.round(priceUsd * 100);
  return roundToTwoDecimals((usdCents * bcvRate) / 100);
}

export function formatUsd(amount: number, options?: { isStartingPrice?: boolean }): string {
  const rounded = roundToTwoDecimals(amount);
  const formatted = Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(2);
  return options?.isStartingPrice ? `Desde $${formatted}` : `$${formatted}`;
}

export function formatVes(amount: number): string {
  const rounded = roundToTwoDecimals(amount);
  const formatted = new Intl.NumberFormat("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rounded);
  return `Bs. ${formatted}`;
}

export function formatPriceSummary(
  priceUsd: number,
  bcvRate: number | null | undefined,
  options?: { isStartingPrice?: boolean },
): string {
  const usdLabel = formatUsd(priceUsd, options);
  const vesAmount = convertUsdToVes(priceUsd, bcvRate);
  if (vesAmount === null) {
    return `${usdLabel} (${BCV_UNAVAILABLE_LABEL})`;
  }
  return `${usdLabel} / ${formatVes(vesAmount)} BCV`;
}

/**
 * Calculates clinic-managed installment plans separately from Cashea eligibility.
 */
export function calculateClinicInstallments(
  service: Pick<DentalService, "priceUsd" | "clinicInstallments">,
): ClinicInstallmentPlan | null {
  const plan = service.clinicInstallments;
  if (!plan?.enabled || plan.count <= 0 || plan.initialPercent < 0 || plan.initialPercent >= 100) {
    return null;
  }

  const totalCents = Math.round(service.priceUsd * 100);
  const initialCents = Math.round((totalCents * plan.initialPercent) / 100);
  const remainingCents = Math.max(0, totalCents - initialCents);
  const perInstallmentCents = Math.round(remainingCents / plan.count);

  return {
    initialUsd: roundToTwoDecimals(initialCents / 100),
    installmentCount: plan.count,
    perInstallmentUsd: roundToTwoDecimals(perInstallmentCents / 100),
  };
}
