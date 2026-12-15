import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site.config";
import {
  buildDesignDeepLink,
  buildFavoritesWhatsAppMessage,
  buildInspoWhatsAppMessage,
  buildLookbookBookingMessage,
  buildWhatsAppUrl,
  isValidVenezuelanMobile,
  normalizeVePhoneToWa,
} from "@/lib/whatsapp";

describe("manicure whatsapp templates and VE mobile helpers", () => {
  it("validates Venezuelan mobile prefixes including 0422", () => {
    expect(isValidVenezuelanMobile("0422-555-1234")).toBe(true);
    expect(isValidVenezuelanMobile("+58 414 555 0000")).toBe(true);
    expect(isValidVenezuelanMobile("0415-555-1234")).toBe(false);
    expect(normalizeVePhoneToWa("0422-555-1234")).toBe("584225551234");
  });

  it("uses siteUrl from config and falls back to runtimeOrigin when empty", () => {
    expect(buildDesignDeepLink("set-02", "https://ateliernude.demo.ve/")).toBe(
      "https://ateliernude.demo.ve/?design=set-02",
    );
    expect(buildDesignDeepLink("set-02", "", "http://localhost:3012")).toBe(
      "http://localhost:3012/?design=set-02",
    );
  });

  it("pluralizes favorite count dynamically (1 vs multiple)", () => {
    const one = siteConfig.lookbook.slice(0, 1);
    const msgOne = buildFavoritesWhatsAppMessage(one, siteConfig.brand.siteUrl);
    expect(msgOne).toContain("guardé este diseño favorito");
    expect(msgOne).toContain("[Ref: Web-Favoritos]");

    const two = siteConfig.lookbook.slice(0, 2);
    const msgTwo = buildFavoritesWhatsAppMessage(two, siteConfig.brand.siteUrl);
    expect(msgTwo).toContain("guardé estos 2 diseños favoritos");
    expect(msgTwo).toContain("https://ateliernude.demo.ve/?design=set-02");
  });

  it("builds Lookbook and Inspiration messages and encodes wa.me URL cleanly", () => {
    const design = siteConfig.lookbook[1]!;
    const msg = buildLookbookBookingMessage({
      design,
      techniqueLabel: "Extensiones en Soft Gel",
      lengthLabel: "Mediano (M)",
      shapeLabel: "Almendrada",
      addonsSummary: "Francesa (Incluido $0), Retiro de otro salón (+$5)",
      totalSummary: "$35 (Tasa BCV sujeta a verificación)",
      durationFormatted: "2 h 15 min",
      depositSummary: "$10",
      preferredDay: "Jueves",
      preferredTurn: "Tarde",
      clientName: "Andrea Silva",
      siteUrl: siteConfig.brand.siteUrl,
    });
    expect(msg).toContain("#SET-02");
    expect(msg).toContain("https://ateliernude.demo.ve/?design=set-02");
    expect(msg).toContain("[Ref: Web-Lookbook]");

    const inspo = buildInspoWhatsAppMessage({
      techniqueLabel: "Rubber Base",
      lengthLabel: "Corto (S)",
      hasRemoval: "Sí, semipermanente",
      preferredTurn: "Mañana",
    });
    expect(inspo).toContain("[Ref: Web-Bot-Inspo]");

    const url = buildWhatsAppUrl(siteConfig.contact.whatsappNumber, inspo);
    expect(url.startsWith("https://wa.me/584225551234?text=")).toBe(true);
  });

  it("includes external Pinterest/IG reference link only when provided", () => {
    const withRef = buildLookbookBookingMessage({
      design: siteConfig.lookbook[0],
      techniqueLabel: "Nivelación con Rubber Base",
      lengthLabel: "Corto (S)",
      shapeLabel: "Almendrada",
      addonsSummary: "Sin extras",
      totalSummary: "$24",
      durationFormatted: "1 h 25 min",
      depositSummary: "$10",
      preferredDay: "Viernes",
      preferredTurn: "Mañana",
      clientName: "Camila Pérez",
      referenceUrl: "https://pin.it/abc1234",
      siteUrl: siteConfig.brand.siteUrl,
    });
    expect(withRef).toContain("*Referencia externa (Pinterest/IG):* https://pin.it/abc1234");

    const withoutRef = buildLookbookBookingMessage({
      design: siteConfig.lookbook[0],
      techniqueLabel: "Nivelación con Rubber Base",
      lengthLabel: "Corto (S)",
      shapeLabel: "Almendrada",
      addonsSummary: "Sin extras",
      totalSummary: "$24",
      durationFormatted: "1 h 25 min",
      depositSummary: "$10",
      preferredDay: "Viernes",
      preferredTurn: "Mañana",
      clientName: "Camila Pérez",
      referenceUrl: "   ",
      siteUrl: siteConfig.brand.siteUrl,
    });
    expect(withoutRef).not.toContain("Referencia externa");
  });
});
