import { DemoBookingProvider } from "@/lib/booking/demo-provider";
import type { BookingProvider } from "@/lib/booking/types";

export * from "@/lib/booking/types";
export { DemoBookingProvider, buildSeedDemoBookings } from "@/lib/booking/demo-provider";

let cachedProvider: BookingProvider | null = null;

/**
 * Returns the active BookingProvider.
 * Nivel 2 (Demo / Portfolio): DemoBookingProvider (localStorage).
 * Nivel 3 (Production Client): swap here for SupabaseBookingProvider.
 */
export function getBookingProvider(): BookingProvider {
  if (!cachedProvider) {
    cachedProvider = new DemoBookingProvider();
  }
  return cachedProvider;
}
