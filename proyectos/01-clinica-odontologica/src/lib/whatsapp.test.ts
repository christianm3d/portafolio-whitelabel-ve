import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site.config";
import {
  buildAdminReminderWhatsAppMessage,
  buildBookingWhatsAppMessage,
  buildBotServiceWhatsAppMessage,
  buildUrgencyWhatsAppMessage,
  buildWhatsAppUrl,
  isValidVenezuelanMobile,
  normalizeVePhoneToWa,
} from "@/lib/whatsapp";

describe("whatsapp helpers", () => {
  it("validates all active Venezuelan mobile prefixes including 0422", () => {
    const validNumbers = [
      "0412-555-1234",
      "04145551234",
      "0416 555 1234",
      "0422-555-9876",
      "+58 422 555 9876",
      "584245551111",
      "4265551111",
    ];
    for (const phone of validNumbers) {
      expect(isValidVenezuelanMobile(phone)).toBe(true);
    }
  });

  it("rejects invalid carrier prefixes and wrong digit counts", () => {
    expect(isValidVenezuelanMobile("0415-555-1234")).toBe(false);
    expect(isValidVenezuelanMobile("0212-555-1234")).toBe(false);
    expect(isValidVenezuelanMobile("0422-555-123")).toBe(false);
    expect(isValidVenezuelanMobile("")).toBe(false);
  });

  it("normalizes local and formatted Venezuelan numbers into wa.me international format", () => {
    expect(normalizeVePhoneToWa("0422-555-9876")).toBe("584225559876");
    expect(normalizeVePhoneToWa("+58 412 555 1234")).toBe("584125551234");
    expect(normalizeVePhoneToWa("4145550000")).toBe("584145550000");
    expect(normalizeVePhoneToWa("0212-555-1234")).toBeNull();
  });

  it("encodes WhatsApp URLs cleanly with encodeURIComponent", () => {
    const url = buildWhatsAppUrl("0412-555-1234", "Hola María & José\nCita 10:30 AM");
    expect(url).toBe(
      "https://wa.me/584125551234?text=Hola%20Mar%C3%ADa%20%26%20Jos%C3%A9%0ACita%2010%3A30%20AM",
    );
  });

  it("includes tracking tag and booking fields in booking message", () => {
    const msg = buildBookingWhatsAppMessage({
      bookingCode: "AURA-1003",
      patientName: "Ana Pérez",
      serviceName: "Limpieza ultrasónica y pulido",
      priceSummary: "$35 (Tasa BCV sujeta a verificación)",
      specialistName: "Dra. Valeria Mendoza",
      dateFormatted: "Mar 15 dic",
      timeFormatted: "10:30 AM",
      paymentMethod: "Pago Móvil (Tasa BCV)",
    });

    expect(msg).toContain("AURA-1003");
    expect(msg).toContain("Ana Pérez");
    expect(msg).toContain("[Ref: Web-Agendador]");
  });

  it("builds urgency, bot financing (clinic installments vs Cashea), and admin reminder templates", () => {
    const urgency = buildUrgencyWhatsAppMessage({
      patientName: "José",
      symptom: "Dolor agudo",
      sinceWhen: "Desde anoche",
    });
    expect(urgency).toContain("SOLICITUD DE URGENCIA DENTAL");
    expect(urgency).toContain("[Ref: Web-Urgencia]");

    const whitening = siteConfig.services.find((s) => s.id === "blanqueamiento-led");
    expect(whitening).toBeDefined();
    const botMsg = buildBotServiceWhatsAppMessage(whitening!, "$120");
    expect(botMsg).toContain("cuotas propias de la clínica o Cashea");
    expect(botMsg).toContain("[Ref: Web-Bot]");

    const reminder = buildAdminReminderWhatsAppMessage({
      patientName: "María",
      brandName: siteConfig.brand.name,
      dateFormatted: "Mañana",
      timeFormatted: "10:00 AM",
      serviceName: "Consulta y diagnóstico digital",
      landmark: siteConfig.brand.landmark,
    });
    expect(reminder).toContain("Clínica Dental Aura");
    expect(reminder).toContain("responde *SÍ*");
  });
});
