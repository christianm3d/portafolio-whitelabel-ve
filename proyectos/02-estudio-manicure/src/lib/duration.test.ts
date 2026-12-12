import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site.config";
import {
  calculateLengthDeltaMin,
  calculateQuoteDurationMin,
  formatDurationEs,
} from "@/lib/duration";

describe("manicure duration calculation", () => {
  it("does not double-count included addon minutes or included length minutes", () => {
    const set02 = siteConfig.lookbook.find((item) => item.id === "set-02")!;
    // Base 110 min, lengthIncluded M, includedAddonIds ["french"]
    expect(calculateLengthDeltaMin("S", "M", siteConfig)).toBe(0);
    expect(calculateLengthDeltaMin("M", "M", siteConfig)).toBe(0);
    expect(calculateLengthDeltaMin("L", "M", siteConfig)).toBe(10);

    const mins = calculateQuoteDurationMin(
      {
        design: set02,
        selectedLength: "M",
        selectedAddonIds: ["french", "retiro-otro"],
      },
      siteConfig,
    );

    // 110 + 0 (M included) + 0 (french included) + 25 (retiro-otro) = 135 min
    expect(mins).toBe(135);
    expect(formatDurationEs(mins)).toBe("2 h 15 min");
  });

  it("formats hours and minutes cleanly in Spanish", () => {
    expect(formatDurationEs(45)).toBe("45 min");
    expect(formatDurationEs(60)).toBe("1 h");
    expect(formatDurationEs(95)).toBe("1 h 35 min");
  });
});
