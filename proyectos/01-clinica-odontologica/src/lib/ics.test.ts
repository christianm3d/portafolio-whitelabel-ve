import { describe, expect, it } from "vitest";
import { buildGoogleCalendarUrl, generateAppointmentIcs } from "@/lib/ics";

describe("calendar ICS and Google Calendar helpers", () => {
  const sample = {
    bookingCode: "AURA-1005",
    serviceName: "Limpieza ultrasónica y pulido",
    brandName: "Clínica Dental Aura",
    specialistName: "Dra. Valeria Mendoza",
    landmark: "Torre Cristal, Piso 4, Chacao",
    dateKey: "2026-12-15",
    startTime: "10:30",
    durationMin: 45,
    phoneDisplay: "0412-555-1234",
  };

  it("generates a valid RFC 5545 VCALENDAR with 24h and 2h VALARM entries", () => {
    const ics = generateAppointmentIcs(sample);
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("AURA-1005");
    // 10:30 Caracas (UTC-4) -> 14:30 UTC
    expect(ics).toContain("DTSTART:20261215T143000Z");
    expect(ics).toContain("BEGIN:VALARM");
    expect(ics).toContain("TRIGGER:-PT24H");
    expect(ics).toContain("TRIGGER:-PT2H");
    expect(ics).toContain("END:VCALENDAR");
  });

  it("builds a valid Google Calendar template URL with UTC timestamps", () => {
    const url = buildGoogleCalendarUrl(sample);
    expect(url).toContain("https://calendar.google.com/calendar/render?");
    expect(url).toContain("dates=20261215T143000Z%2F20261215T151500Z");
  });
});
