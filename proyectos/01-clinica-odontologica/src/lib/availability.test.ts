import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site.config";
import {
  findNextAvailableSlot,
  formatTime12h,
  getAvailableSlotsForDate,
  getCaracasDateParts,
  getClinicOpenStatus,
} from "@/lib/availability";

describe("availability in America/Caracas", () => {
  it("extracts Caracas UTC-4 wall-clock parts accurately", () => {
    // 2026-12-14 14:30 UTC -> 10:30 AM Caracas (Monday)
    const now = new Date("2026-12-14T14:30:00Z");
    const parts = getCaracasDateParts(now);
    expect(parts.dateKey).toBe("2026-12-14");
    expect(parts.dayOfWeek).toBe(1);
    expect(parts.hours).toBe(10);
    expect(parts.minutes).toBe(30);
    expect(formatTime12h("14:30")).toBe("2:30 PM");
  });

  it("returns no slots on Sundays or past dates", () => {
    const mondayMorning = new Date("2026-12-14T13:00:00Z"); // 9:00 AM Caracas
    // Sunday 2026-12-20
    expect(getAvailableSlotsForDate("2026-12-20", 30, [], siteConfig, mondayMorning)).toEqual([]);
    // Past date 2026-12-13
    expect(getAvailableSlotsForDate("2026-12-13", 30, [], siteConfig, mondayMorning)).toEqual([]);
  });

  it("excludes conflicting booked intervals and respects appointment duration", () => {
    const mondayEarly = new Date("2026-12-14T12:00:00Z"); // 8:00 AM Caracas
    const slots = getAvailableSlotsForDate(
      "2026-12-15", // Tuesday
      45,
      [
        {
          dateKey: "2026-12-15",
          startTime: "10:00",
          durationMin: 45,
          specialistId: "dra-valeria",
          status: "confirmed",
        },
        {
          dateKey: "2026-12-15",
          startTime: "11:00",
          durationMin: 30,
          specialistId: "dra-valeria",
          status: "cancelled",
        },
      ],
      siteConfig,
      mondayEarly,
      "dra-valeria",
    );

    const startTimes = slots.map((s) => s.startTime);
    // 09:30 + 45 = 10:15 overlaps 10:00..10:45 -> excluded
    expect(startTimes).not.toContain("09:30");
    expect(startTimes).not.toContain("10:00");
    expect(startTimes).not.toContain("10:30");
    // Cancelled 11:00 booking must remain available
    expect(startTimes).toContain("11:00");
    // 17:30 + 45 = 18:15 exceeds 18:00 close -> excluded
    expect(startTimes).not.toContain("17:30");
    expect(startTimes).toContain("17:00");
  });

  it("finds the next available slot skipping Sunday and reports clinic open status", () => {
    // Saturday 2026-12-12 at 19:00 UTC = 3:00 PM Caracas (after 2:00 PM close)
    const satAfternoon = new Date("2026-12-12T19:00:00Z");
    expect(getClinicOpenStatus(siteConfig, satAfternoon).isOpen).toBe(false);

    const next = findNextAvailableSlot(30, [], siteConfig, satAfternoon);
    expect(next).not.toBeNull();
    // Skips Sunday 2026-12-13, lands on Monday 2026-12-14 08:30
    expect(next?.dateKey).toBe("2026-12-14");
    expect(next?.startTime).toBe("08:30");
  });
});
