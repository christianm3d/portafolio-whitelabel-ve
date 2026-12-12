import { describe, expect, it } from "vitest";
import {
  BCV_UNAVAILABLE_LABEL,
  calculateClinicInstallments,
  convertUsdToVes,
  formatPriceSummary,
  formatUsd,
  formatVes,
} from "@/lib/pricing";

describe("pricing and BCV conversion", () => {
  it("converts USD to VES accurately when a valid BCV rate is provided", () => {
    expect(convertUsdToVes(35, 52.4)).toBe(1834);
    expect(convertUsdToVes(20.5, 50.12)).toBe(1027.46);
  });

  it("returns null without hardcoded fallback when BCV rate is unavailable or invalid", () => {
    expect(convertUsdToVes(35, null)).toBeNull();
    expect(convertUsdToVes(35, undefined)).toBeNull();
    expect(convertUsdToVes(35, 0)).toBeNull();
    expect(convertUsdToVes(35, -10)).toBeNull();
    expect(convertUsdToVes(35, Number.NaN)).toBeNull();
  });

  it("formats price summaries safely with and without BCV rate", () => {
    expect(formatPriceSummary(35, null)).toBe(`$35 (${BCV_UNAVAILABLE_LABEL})`);
    expect(formatPriceSummary(40, undefined, { isStartingPrice: true })).toBe(
      `Desde $40 (${BCV_UNAVAILABLE_LABEL})`,
    );

    const withRate = formatPriceSummary(20, 50);
    expect(withRate).toContain("$20");
    expect(withRate).toContain("BCV");
    expect(formatVes(1000)).toContain("Bs.");
    expect(formatUsd(35.5)).toBe("$35.50");
  });

  it("calculates clinic-managed installments independently from Cashea", () => {
    const plan = calculateClinicInstallments({
      priceUsd: 120,
      clinicInstallments: { enabled: true, initialPercent: 50, count: 2 },
    });
    expect(plan).toEqual({
      initialUsd: 60,
      installmentCount: 2,
      perInstallmentUsd: 30,
    });

    expect(
      calculateClinicInstallments({
        priceUsd: 40,
        clinicInstallments: undefined,
      }),
    ).toBeNull();
  });
});
