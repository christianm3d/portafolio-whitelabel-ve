import type { TimeSlot, NextAvailableSlot } from "@/lib/availability";

export type BookingStatus = "confirmed" | "pending" | "cancelled";

export interface BookingRecord {
  id: string;
  bookingCode: string;
  serviceId: string;
  serviceName: string;
  priceUsd: number;
  durationMin: number;
  specialistId: string;
  specialistName: string;
  dateKey: string; // YYYY-MM-DD (America/Caracas)
  startTime: string; // HH:mm
  patientName: string;
  patientWhatsapp: string;
  paymentMethod: string;
  notes?: string;
  status: BookingStatus;
  createdAtIso: string;
}

export interface CreateBookingInput {
  serviceId: string;
  specialistId: string;
  dateKey: string;
  startTime: string;
  patientName: string;
  patientWhatsapp: string;
  paymentMethod: string;
  notes?: string;
}

/**
 * Adapter contract for booking persistence & availability.
 * Nivel 2 uses DemoBookingProvider (localStorage).
 * Nivel 3 swaps in SupabaseBookingProvider (Postgres + Auth/RLS + Resend + Cron)
 * without changing any UI or business logic.
 */
export interface BookingProvider {
  readonly mode: "demo" | "supabase";
  listBookings(): Promise<BookingRecord[]>;
  createBooking(input: CreateBookingInput): Promise<BookingRecord>;
  updateBookingStatus(bookingId: string, status: BookingStatus): Promise<BookingRecord | null>;
  getAvailableSlots(dateKey: string, durationMin: number, specialistId?: string): Promise<TimeSlot[]>;
  getNextAvailableSlot(durationMin: number): Promise<NextAvailableSlot | null>;
}
