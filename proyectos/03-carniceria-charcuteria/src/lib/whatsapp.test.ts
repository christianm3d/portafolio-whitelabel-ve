import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site.config";
import { calculateOrderTotals } from "@/lib/pricing";
import {
  buildDailyPriceListForWhatsApp,
  buildOnTheWayAlertMessage,
  buildOrderTrackingUrl,
  buildOrderWhatsAppMessage,
  buildReadyPickupAlertMessage,
  buildWhatsAppUrl,
  isValidVenezuelanMobile,
} from "@/lib/whatsapp";

describe("butcher whatsapp templates, dynamic URLs and daily price list", () => {
  it("validates VE mobile prefixes including 0422 and builds dynamic tracking URLs", () => {
    expect(isValidVenezuelanMobile("0422-555-3318")).toBe(true);
    expect(isValidVenezuelanMobile("0414-555-1234")).toBe(true);
    expect(isValidVenezuelanMobile("0419-555-1234")).toBe(false);

    expect(buildOrderTrackingUrl("CAR-1005", "https://cortenoble.demo.ve/")).toBe(
      "https://cortenoble.demo.ve/pedido/CAR-1005",
    );
    expect(buildOrderTrackingUrl("CAR-1005", "", "http://localhost:3013")).toBe(
      "http://localhost:3013/pedido/CAR-1005",
    );
  });

  it("formats order message with cuts, budget mode, and deliveryFeeUsd: null", () => {
    const items = [
      {
        id: "1",
        productId: "carne-molida",
        productName: "Carne Molida de Primera",
        saleMode: "weight" as const,
        orderMode: "budget" as const,
        pricePerUnitUsd: 8.2,
        grams: 610,
        budgetUsd: 5,
        cutPreference: "Molida 1 vez",
        lineTotalUsd: 5,
      },
    ];
    const totals = calculateOrderTotals(items, "delivery", null, null);
    const msg = buildOrderWhatsAppMessage({
      orderCode: "CAR-1003",
      items,
      fulfillment: "delivery",
      deliveryZoneLabel: "Otras zonas",
      deliveryAddress: "El Hatillo",
      totals,
      paymentMethod: "Pago Móvil (Tasa BCV)",
      customerName: "Pedro Ruiz",
      bcvRate: null,
      siteUrl: siteConfig.brand.siteUrl,
    });

    expect(msg).toContain("#CAR-1003");
    expect(msg).toContain("~610 g ($5.00)");
    expect(msg).toContain("+ delivery por confirmar");
    expect(msg).toContain("[Ref: Web-Pedido]");
    expect(buildWhatsAppUrl("0414-555-1234", msg)).toContain("https://wa.me/584145551234?text=");
  });

  it("includes verified scale amount, BCV equivalent when available, and Pago Móvil in Plantilla 2", () => {
    const readyWithBcv = buildReadyPickupAlertMessage({
      customerName: "Elena",
      orderCode: "CAR-1002",
      brandName: siteConfig.brand.shortName,
      verifiedTotalUsd: 19.2,
      bcvRate: 50,
      pagoMovil: siteConfig.payments.pagoMovil,
      siteUrl: siteConfig.brand.siteUrl,
    });

    expect(readyWithBcv).toContain("$19.20");
    expect(readyWithBcv).toContain("Bs.");
    expect(readyWithBcv).toContain("Banesco (0134)");
    expect(readyWithBcv).toContain("J-50234567-8");
    expect(readyWithBcv).toContain("https://cortenoble.demo.ve/pedido/CAR-1002");

    const onTheWay = buildOnTheWayAlertMessage({
      customerName: "Carlos",
      orderCode: "CAR-1001",
      etaMinutes: "20 min",
      siteUrl: siteConfig.brand.siteUrl,
    });
    expect(onTheWay).toContain("EN CAMINO A DOMICILIO");
  });

  it("excludes inStock: false products from Daily WhatsApp Price List", () => {
    const list = buildDailyPriceListForWhatsApp(siteConfig, 50);
    expect(list).toContain("Solomo de Cuerito");
    expect(list).toContain("Combo Parrillero");
    // Punta Trasera Madurada has inStock: false -> must NOT appear
    expect(list).not.toContain("Punta Trasera Madurada");
  });
});
