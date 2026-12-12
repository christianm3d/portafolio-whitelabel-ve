import { ClinicPageClient } from "@/components/ClinicPageClient";
import { siteConfig } from "@/config/site.config";
import { findNextAvailableSlot, getClinicOpenStatus } from "@/lib/availability";
import { buildSeedDemoBookings } from "@/lib/booking";

export default function HomePage() {
  const now = new Date();
  const seeded = buildSeedDemoBookings(siteConfig, now);
  const nextSlot = findNextAvailableSlot(30, seeded, siteConfig, now);

  return (
    <ClinicPageClient
      initialOpenLabel={getClinicOpenStatus(siteConfig, now).label}
      initialNextSlotLabel={nextSlot ? nextSlot.label : "Consultar horarios disponibles"}
    />
  );
}
