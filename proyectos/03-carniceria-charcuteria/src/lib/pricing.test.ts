import { describe, expect, it } from "vitest";
import {
  BCV_UNAVAILABLE_LABEL,
  calculateBudgetOrder,
  calculateOrderTotals,
  calculateUnitLineUsd,
  calculateWeightLineUsd,
  convertUsdToVes,
  formatGrams,
  formatOrderTotalSummary,
} from "@/lib/pricing";

describe("butcher pricing, weight fractions, budget mode and deliveryFeeUsd: null", () => {
  it("calculates weight fractions in integer cents without floating-point drift", () => {
    expect(calculateWeightLineUsd(10.5, 250)).toBe(2.63);
    expect(calculateWeightLineUsd(9.8, 500)).toBe(4.9);
    expect(calculateWeightLineUsd(8.2, 1000)).toBe(8.2);
    expect(formatGrams(250)).toBe("250 g");
    expect(formatGrams(1000)).toBe("1 kg");
    expect(formatGrams(1500)).toBe("1.5 kg");
  });

  it("enforces $1 minimum in budget mode and rounds estimated grams to multiples of 5g/10g", () => {
    // Below $1 clamps to $1 minimum
    const minCase = calculateBudgetOrder(10, 0.25);
    expect(minCase.budgetUsd).toBe(1);
    expect(minCase.estimatedGrams).toBe(100);
    expect(minCase.estimatedGrams % 5).toBe(0);

    // $5 of $8.20/kg -> 609.75g -> rounds to multiple of 10g = 610g
    const molida = calculateBudgetOrder(8.2, 5);
    expect(molida.budgetUsd).toBe(5);
    expect(molida.estimatedGrams).toBe(610);
    expect(molida.estimatedGrams % 10).toBe(0);

    // $2 of $10.50/kg -> 190.47g -> rounds to multiple of 5g = 190g
    const jamon = calculateBudgetOrder(10.5, 2);
    expect(jamon.estimatedGrams).toBe(190);
    expect(jamon.estimatedGrams % 5).toBe(0);
  });

  it("never coerces deliveryFeeUsd: null to $0 and formats pending delivery summary cleanly", () => {
    const items = [
      { lineTotalUsd: calculateWeightLineUsd(9.8, 1000) },
      { lineTotalUsd: calculateUnitLineUsd(29, 1) },
    ];

    const pendingTotals = calculateOrderTotals(items, "delivery", null, null);
    expect(pendingTotals.itemsSubtotalUsd).toBe(38.8);
    expect(pendingTotals.deliveryFeeUsd).toBeNull();
    expect(pendingTotals.deliveryPending).toBe(true);
    expect(pendingTotals.totalVes).toBeNull();

    const summary = formatOrderTotalSummary(pendingTotals, null);
    expect(summary).toContain("Total productos ($38.80");
    expect(summary).toContain("+ delivery por confirmar");
    expect(summary).toContain(BCV_UNAVAILABLE_LABEL);
  });

  it("calculates known delivery fee and safe BCV conversion", () => {
    const totals = calculateOrderTotals([{ lineTotalUsd: 14.8 }], "delivery", 2, 50);
    expect(totals.deliveryPending).toBe(false);
    expect(totals.deliveryFeeUsd).toBe(2);
    expect(totals.totalUsd).toBe(16.8);
    expect(totals.totalVes).toBe(840);
    expect(convertUsdToVes(10, 0)).toBeNull();
  });
});
