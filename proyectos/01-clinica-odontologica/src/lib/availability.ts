import type { ClinicSiteConfig } from "@/config/site.config";

/** Venezuela Standard Time is permanently UTC-4 (no DST). */
const CARACAS_OFFSET_MS = -4 * 60 * 60 * 1000;
const DEFAULT_LEAD_TIME_MINUTES = 30;

export interface CaracasDateParts {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  dayOfWeek: number; // 0 = Sun .. 6 = Sat
  hours: number;
  minutes: number;
  minutesOfDay: number;
  dateKey: string; // YYYY-MM-DD
}

export interface BookedInterval {
  dateKey: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  durationMin: number;
  specialistId?: string;
  status?: "confirmed" | "pending" | "cancelled";
}

export interface TimeSlot {
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  label: string; // e.g. "9:00 AM"
}

export interface NextAvailableSlot {
  dateKey: string;
  startTime: string;
  label: string; // e.g. "Hoy, 3:30 PM" or "Mañana, 9:00 AM"
  isToday: boolean;
  isTomorrow: boolean;
}

export function parseTimeToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(":");
  const hours = Number(hStr);
  const minutes = Number(mStr);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) {
    throw new Error(`Invalid time format: ${hhmm}`);
  }
  return hours * 60 + minutes;
}

export function minutesToTimeString(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function formatTime12h(hhmm: string): string {
  const totalMinutes = parseTimeToMinutes(hhmm);
  const hours24 = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(minutes).padStart(2, "0")} ${period}`;
}

export function getCaracasDateParts(date: Date): CaracasDateParts {
  const shifted = new Date(date.getTime() + CARACAS_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1;
  const day = shifted.getUTCDate();
  const dayOfWeek = shifted.getUTCDay();
  const hours = shifted.getUTCHours();
  const minutes = shifted.getUTCMinutes();
  const dateKey = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  return {
    year,
    month,
    day,
    dayOfWeek,
    hours,
    minutes,
    minutesOfDay: hours * 60 + minutes,
    dateKey,
  };
}

export function addDaysToDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const utc = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, (d ?? 1) + days));
  return `${utc.getUTCFullYear()}-${String(utc.getUTCMonth() + 1).padStart(2, "0")}-${String(utc.getUTCDate()).padStart(2, "0")}`;
}

export function getDayOfWeekFromDateKey(dateKey: string): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1)).getUTCDay();
}

export function formatShortSpanishDate(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const utc = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1, 12, 0, 0));
  const weekdays = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  return `${weekdays[utc.getUTCDay()]} ${utc.getUTCDate()} ${months[utc.getUTCMonth()]}`;
}

export function getClinicOpenStatus(
  config: ClinicSiteConfig,
  now: Date = new Date(),
): { isOpen: boolean; label: string } {
  const parts = getCaracasDateParts(now);
  const todaySchedule = config.schedule.weeklyHours[parts.dayOfWeek];

  if (!todaySchedule) {
    return { isOpen: false, label: "Cerrado hoy" };
  }

  const openMin = parseTimeToMinutes(todaySchedule.open);
  const closeMin = parseTimeToMinutes(todaySchedule.close);

  if (parts.minutesOfDay >= openMin && parts.minutesOfDay < closeMin) {
    return {
      isOpen: true,
      label: `Abierto hoy hasta las ${formatTime12h(todaySchedule.close)}`,
    };
  }

  if (parts.minutesOfDay < openMin) {
    return {
      isOpen: false,
      label: `Abre hoy a las ${formatTime12h(todaySchedule.open)}`,
    };
  }

  return { isOpen: false, label: "Cerrado por hoy" };
}

export function getAvailableSlotsForDate(
  dateKey: string,
  durationMin: number,
  existingBookings: BookedInterval[],
  config: ClinicSiteConfig,
  now: Date = new Date(),
  specialistId?: string,
): TimeSlot[] {
  const nowParts = getCaracasDateParts(now);
  if (dateKey < nowParts.dateKey) {
    return [];
  }

  const dayOfWeek = getDayOfWeekFromDateKey(dateKey);
  const daySchedule = config.schedule.weeklyHours[dayOfWeek];
  if (!daySchedule) {
    return [];
  }

  const openMin = parseTimeToMinutes(daySchedule.open);
  const closeMin = parseTimeToMinutes(daySchedule.close);
  const step = config.schedule.slotIntervalMin;
  const minStartToday = nowParts.minutesOfDay + DEFAULT_LEAD_TIME_MINUTES;

  const activeBookings = existingBookings
    .filter((b) => {
      if (b.dateKey !== dateKey) return false;
      if (b.status === "cancelled") return false;
      if (specialistId && b.specialistId && b.specialistId !== specialistId) {
        return false;
      }
      return true;
    })
    .map((b) => {
      const start = parseTimeToMinutes(b.startTime);
      return { start, end: start + b.durationMin };
    });

  const slots: TimeSlot[] = [];

  for (let start = openMin; start + durationMin <= closeMin; start += step) {
    if (dateKey === nowParts.dateKey && start < minStartToday) {
      continue;
    }

    const end = start + durationMin;
    const hasConflict = activeBookings.some((booking) => start < booking.end && end > booking.start);
    if (hasConflict) {
      continue;
    }

    const startTime = minutesToTimeString(start);
    const endTime = minutesToTimeString(end);
    slots.push({
      startTime,
      endTime,
      label: formatTime12h(startTime),
    });
  }

  return slots;
}

export function findNextAvailableSlot(
  durationMin: number,
  existingBookings: BookedInterval[],
  config: ClinicSiteConfig,
  now: Date = new Date(),
  maxLookaheadDays = 14,
): NextAvailableSlot | null {
  const nowParts = getCaracasDateParts(now);

  for (let offset = 0; offset <= maxLookaheadDays; offset += 1) {
    const candidateDate = addDaysToDateKey(nowParts.dateKey, offset);
    const slots = getAvailableSlotsForDate(candidateDate, durationMin, existingBookings, config, now);
    const first = slots[0];
    if (first) {
      const isToday = offset === 0;
      const isTomorrow = offset === 1;
      const prefix = isToday ? "Hoy" : isTomorrow ? "Mañana" : formatShortSpanishDate(candidateDate);
      return {
        dateKey: candidateDate,
        startTime: first.startTime,
        label: `${prefix}, ${first.label}`,
        isToday,
        isTomorrow,
      };
    }
  }

  return null;
}
