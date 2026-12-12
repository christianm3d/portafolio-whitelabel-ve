import { siteConfig, type ClinicSiteConfig } from "@/config/site.config";
import {
  addDaysToDateKey,
  findNextAvailableSlot,
  getAvailableSlotsForDate,
  getCaracasDateParts,
  getDayOfWeekFromDateKey,
  type NextAvailableSlot,
  type TimeSlot,
} from "@/lib/availability";
import type { BookingProvider, BookingRecord, BookingStatus, CreateBookingInput } from "@/lib/booking/types";

const STORAGE_KEY = "clinica_aura_demo_bookings_v1";

function findNextOpenDateKey(config: ClinicSiteConfig, now: Date, minOffsetDays = 1): string {
  const parts = getCaracasDateParts(now);
  for (let offset = minOffsetDays; offset <= 10; offset += 1) {
    const candidate = addDaysToDateKey(parts.dateKey, offset);
    if (config.schedule.weeklyHours[getDayOfWeekFromDateKey(candidate)]) {
      return candidate;
    }
  }
  return addDaysToDateKey(parts.dateKey, minOffsetDays);
}

export function buildSeedDemoBookings(config: ClinicSiteConfig = siteConfig, now: Date = new Date()): BookingRecord[] {
  const nextOpenDay = findNextOpenDateKey(config, now, 1);
  const serviceA = config.services[1] ?? config.services[0];
  const serviceB = config.services[0];
  const specialistA = config.team[0];
  const specialistB = config.team[1] ?? config.team[0];

  if (!serviceA || !serviceB || !specialistA || !specialistB) {
    return [];
  }

  return [
    {
      id: "demo-seed-1",
      bookingCode: "AURA-1001",
      serviceId: serviceA.id,
      serviceName: serviceA.name,
      priceUsd: serviceA.priceUsd,
      durationMin: serviceA.durationMin,
      specialistId: specialistA.id,
      specialistName: specialistA.name,
      dateKey: nextOpenDay,
      startTime: "10:00",
      patientName: "María González (Demo)",
      patientWhatsapp: "0412-555-0192",
      paymentMethod: "Pago Móvil (Tasa BCV)",
      status: "confirmed",
      createdAtIso: now.toISOString(),
    },
    {
      id: "demo-seed-2",
      bookingCode: "AURA-1002",
      serviceId: serviceB.id,
      serviceName: serviceB.name,
      priceUsd: serviceB.priceUsd,
      durationMin: serviceB.durationMin,
      specialistId: specialistB.id,
      specialistName: specialistB.name,
      dateKey: nextOpenDay,
      startTime: "11:30",
      patientName: "Luis Herrera (Demo)",
      patientWhatsapp: "0422-555-0844",
      paymentMethod: "Zelle",
      status: "pending",
      createdAtIso: now.toISOString(),
    },
  ];
}

export class DemoBookingProvider implements BookingProvider {
  readonly mode = "demo" as const;
  private readonly config: ClinicSiteConfig;

  constructor(config: ClinicSiteConfig = siteConfig) {
    this.config = config;
  }

  private readStorage(): BookingRecord[] {
    if (typeof window === "undefined") {
      return buildSeedDemoBookings(this.config);
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = buildSeedDemoBookings(this.config);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw) as BookingRecord[];
      return Array.isArray(parsed) ? parsed : buildSeedDemoBookings(this.config);
    } catch {
      return buildSeedDemoBookings(this.config);
    }
  }

  private writeStorage(bookings: BookingRecord[]): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  async listBookings(): Promise<BookingRecord[]> {
    return this.readStorage();
  }

  async createBooking(input: CreateBookingInput): Promise<BookingRecord> {
    const existing = this.readStorage();
    const service = this.config.services.find((s) => s.id === input.serviceId);
    if (!service) {
      throw new Error(`Unknown serviceId: ${input.serviceId}`);
    }

    const specialist =
      this.config.team.find((member) => member.id === input.specialistId) ?? this.config.team[0];

    const available = getAvailableSlotsForDate(
      input.dateKey,
      service.durationMin,
      existing,
      this.config,
      new Date(),
      specialist?.id,
    );

    const isSlotFree = available.some((slot) => slot.startTime === input.startTime);
    if (!isSlotFree) {
      throw new Error("El horario seleccionado ya no está disponible.");
    }

    const nextNumber = 1001 + existing.length;
    const record: BookingRecord = {
      id: `demo-${Date.now()}`,
      bookingCode: `AURA-${nextNumber}`,
      serviceId: service.id,
      serviceName: service.name,
      priceUsd: service.priceUsd,
      durationMin: service.durationMin,
      specialistId: specialist?.id ?? "any",
      specialistName: specialist?.name ?? "Especialista de turno",
      dateKey: input.dateKey,
      startTime: input.startTime,
      patientName: input.patientName.trim(),
      patientWhatsapp: input.patientWhatsapp.trim(),
      paymentMethod: input.paymentMethod,
      notes: input.notes?.trim() || undefined,
      status: "confirmed",
      createdAtIso: new Date().toISOString(),
    };

    const updated = [record, ...existing];
    this.writeStorage(updated);
    return record;
  }

  async updateBookingStatus(
    bookingId: string,
    status: BookingStatus,
  ): Promise<BookingRecord | null> {
    const existing = this.readStorage();
    let updatedRecord: BookingRecord | null = null;
    const next = existing.map((item) => {
      if (item.id === bookingId) {
        updatedRecord = { ...item, status };
        return updatedRecord;
      }
      return item;
    });

    if (updatedRecord) {
      this.writeStorage(next);
    }
    return updatedRecord;
  }

  async getAvailableSlots(
    dateKey: string,
    durationMin: number,
    specialistId?: string,
  ): Promise<TimeSlot[]> {
    const existing = this.readStorage();
    return getAvailableSlotsForDate(dateKey, durationMin, existing, this.config, new Date(), specialistId);
  }

  async getNextAvailableSlot(durationMin: number): Promise<NextAvailableSlot | null> {
    const existing = this.readStorage();
    return findNextAvailableSlot(durationMin, existing, this.config, new Date());
  }
}
