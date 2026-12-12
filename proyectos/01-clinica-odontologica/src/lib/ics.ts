import { createEvent, type EventAttributes } from "ics";
import { parseTimeToMinutes } from "@/lib/availability";

export interface CalendarAppointmentInput {
  bookingCode: string;
  serviceName: string;
  brandName: string;
  specialistName: string;
  landmark: string;
  dateKey: string; // YYYY-MM-DD (America/Caracas UTC-4)
  startTime: string; // HH:mm
  durationMin: number;
  phoneDisplay: string;
}

function toUtcDateTuple(dateKey: string, startTime: string): [number, number, number, number, number] {
  const [y, m, d] = dateKey.split("-").map(Number);
  const startMinutes = parseTimeToMinutes(startTime);
  const hours = Math.floor(startMinutes / 60);
  const minutes = startMinutes % 60;
  // Caracas is permanently UTC-4 -> add 4 hours to convert local Caracas wall clock to UTC
  const utc = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1, hours + 4, minutes));
  return [
    utc.getUTCFullYear(),
    utc.getUTCMonth() + 1,
    utc.getUTCDate(),
    utc.getUTCHours(),
    utc.getUTCMinutes(),
  ];
}

function formatGoogleUtcTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}00Z`
  );
}

/**
 * Generates an RFC 5545 .ics string with 24h and 2h reminder alarms.
 */
export function generateAppointmentIcs(input: CalendarAppointmentInput): string {
  const startTuple = toUtcDateTuple(input.dateKey, input.startTime);

  const event: EventAttributes = {
    uid: `${input.bookingCode.toLowerCase()}@clinica-aura.demo`,
    title: `Cita odontológica: ${input.serviceName} (${input.brandName})`,
    description: [
      `Código de cita: ${input.bookingCode}`,
      `Especialista: ${input.specialistName}`,
      `Teléfono / WhatsApp: ${input.phoneDisplay}`,
    ].join("\n"),
    location: input.landmark,
    start: startTuple,
    startInputType: "utc",
    duration: { minutes: input.durationMin },
    status: "CONFIRMED",
    alarms: [
      {
        action: "display",
        description: `Recordatorio 24h: ${input.serviceName} en ${input.brandName}`,
        trigger: { hours: 24, before: true },
      },
      {
        action: "display",
        description: `Recordatorio 2h: ${input.serviceName} en ${input.brandName}`,
        trigger: { hours: 2, before: true },
      },
    ],
  };

  const { error, value } = createEvent(event);
  if (error || !value) {
    throw error ?? new Error("Failed to generate ICS event");
  }

  return value;
}

export function buildGoogleCalendarUrl(input: CalendarAppointmentInput): string {
  const [y, m, d, h, min] = toUtcDateTuple(input.dateKey, input.startTime);
  const startUtc = new Date(Date.UTC(y, m - 1, d, h, min));
  const endUtc = new Date(startUtc.getTime() + input.durationMin * 60 * 1000);

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Cita: ${input.serviceName} — ${input.brandName}`,
    dates: `${formatGoogleUtcTimestamp(startUtc)}/${formatGoogleUtcTimestamp(endUtc)}`,
    details: `Código: ${input.bookingCode}\nEspecialista: ${input.specialistName}\nWhatsApp: ${input.phoneDisplay}`,
    location: input.landmark,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
