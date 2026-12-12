import { describe, expect, it } from "vitest";
import { buildHubWhatsAppUrl, buildLeadQuoteMessage } from "@/lib/hub";

describe("hub WhatsApp helpers", () => {
  it("builds a clean encoded lead quote message and wa.me URL", () => {
    const msg = buildLeadQuoteMessage({
      businessType: "Clínica / Consultorio",
      need: "Agendamiento de citas y catálogo USD/BCV",
      city: "Caracas",
    });

    expect(msg).toContain("Clínica / Consultorio");
    expect(msg).toContain("[Ref: Portafolio-Hub]");

    const url = buildHubWhatsAppUrl("584125550000", msg);
    expect(url.startsWith("https://wa.me/584125550000?text=")).toBe(true);
  });
});
