import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site.config";
import {
  BCV_UNAVAILABLE_LABEL,
  calculateLengthDeltaUsd,
  calculateQuote,
  convertUsdToVes,
  formatPriceSummary,
  getEffectiveAddonPriceUsd,
} from "@/lib/pricing";

describe("manicure pricing without double charging", () => {
  it("never double-charges addons already included in design.includedAddonIds", () => {
    const set01 = siteConfig.lookbook.find((item) => item.id === "set-01")!;
    expect(set01.includedAddonIds).toContain("chrome");

    const chromeAddon = siteConfig.addons.find((a) => a.id === "chrome")!;
    expect(getEffectiveAddonPriceUsd(chromeAddon, set01.includedAddonIds ?? [])).toBe(0);

    const quote = calculateQuote(
      {
        design: set01,
        selectedLength: "S",
        selectedAddonIds: ["chrome", "retiro-otro"],
      },
      siteConfig,
      50,
    );

    // Base $24 + chrome $0 (included) + retiro-otro $5 = $29
    expect(quote.addonsUsd).toBe(5);
    expect(quote.totalUsd).toBe(29);
    expect(quote.totalVes).toBe(1450);
  });

  it("charges length surcharge only by positive delta relative to lengthIncluded", () => {
    const set02 = siteConfig.lookbook.find((item) => item.id === "set-02")!;
    expect(set02.lengthIncluded).toBe("M");

    // Choosing S or M when M is included adds $0
    expect(calculateLengthDeltaUsd("S", "M", siteConfig)).toBe(0);
    expect(calculateLengthDeltaUsd("M", "M", siteConfig)).toBe(0);
    // Upgrading M ($4) -> L ($8) adds only $4
    expect(calculateLengthDeltaUsd("L", "M", siteConfig)).toBe(4);

    const quoteM = calculateQuote(
      { design: set02, selectedLength: "M", selectedAddonIds: ["french"] },
      siteConfig,
    );
    expect(quoteM.lengthDeltaUsd).toBe(0);
    expect(quoteM.addonsUsd).toBe(0);
    expect(quoteM.totalUsd).toBe(30);

    const quoteL = calculateQuote(
      { design: set02, selectedLength: "L", selectedAddonIds: ["french"] },
      siteConfig,
    );
    expect(quoteL.lengthDeltaUsd).toBe(4);
    expect(quoteL.totalUsd).toBe(34);
  });

  it("caps deposit using Math.min(deposit, total) for low-price services", () => {
    const cheapQuote = calculateQuote(
      {
        baseService: { id: "semipermanente", name: "Mini Retoque", priceUsd: 6, durationMin: 30 },
        selectedLength: "S",
        selectedAddonIds: [],
      },
      {
        ...siteConfig,
        policies: { ...siteConfig.policies, depositType: "fixed", depositValue: 10 },
      },
    );

    expect(cheapQuote.totalUsd).toBe(6);
    expect(cheapQuote.depositUsd).toBe(6);
  });

  it("handles per-nail addons and safe BCV null fallback", () => {
    const set03 = siteConfig.lookbook.find((item) => item.id === "set-03")!;
    const quote = calculateQuote(
      {
        design: set03,
        selectedLength: "S",
        selectedAddonIds: ["nail-art"],
        nailArtCount: 3,
      },
      siteConfig,
      null,
    );

    // Base $16 + 3 * $2 = $22
    expect(quote.addonsUsd).toBe(6);
    expect(quote.totalUsd).toBe(22);
    expect(quote.totalVes).toBeNull();
    expect(convertUsdToVes(22, 0)).toBeNull();
    expect(formatPriceSummary(22, null)).toBe(`$22 (${BCV_UNAVAILABLE_LABEL})`);
  });
});
