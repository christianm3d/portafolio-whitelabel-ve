import type { ButcherProduct, ButcherSiteConfig, ProductCategory } from "@/config/site.config";
import {
  BCV_UNAVAILABLE_LABEL,
  convertUsdToVes,
  formatGrams,
  formatOrderTotalSummary,
  formatUsd,
  formatVes,
  type CartOrderItem,
  type OrderTotals,
} from "@/lib/pricing";

const VE_LOCAL_MOBILE_REGEX = /^0?4(12|14|16|22|24|26)\d{7}$/;
const VE_INTL_MOBILE_REGEX = /^584(12|14|16|22|24|26)\d{7}$/;

const CATEGORY_TITLES: Record<ProductCategory, string> = {
  res: "RES",
  pollo: "POLLO",
  cerdo: "CERDO",
  charcuteria: "CHARCUTERÍA",
  quesos: "QUESOS",
  combos: "COMBOS",
};

export function isValidVenezuelanMobile(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  return VE_LOCAL_MOBILE_REGEX.test(digits) || VE_INTL_MOBILE_REGEX.test(digits);
}

export function normalizeVePhoneToWa(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (VE_INTL_MOBILE_REGEX.test(digits)) {
    return digits;
  }
  if (VE_LOCAL_MOBILE_REGEX.test(digits)) {
    const withoutZero = digits.startsWith("0") ? digits.slice(1) : digits;
    return `58${withoutZero}`;
  }
  return null;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const normalized = normalizeVePhoneToWa(phone) ?? phone.replace(/\D/g, "");
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function resolveSiteUrl(configSiteUrl?: string, runtimeOrigin?: string): string {
  const trimmed = configSiteUrl?.trim();
  if (trimmed) {
    return trimmed.replace(/\/+$/, "");
  }
  if (runtimeOrigin?.trim()) {
    return runtimeOrigin.trim().replace(/\/+$/, "");
  }
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, "");
  }
  return "";
}

export function buildOrderTrackingUrl(
  orderCode: string,
  configSiteUrl?: string,
  runtimeOrigin?: string,
): string {
  const base = resolveSiteUrl(configSiteUrl, runtimeOrigin);
  return base
    ? `${base}/pedido/${encodeURIComponent(orderCode)}`
    : `/pedido/${encodeURIComponent(orderCode)}`;
}

export function formatCartItemLine(item: CartOrderItem): string {
  const cutSuffix = item.cutPreference ? ` — Corte: ${item.cutPreference}` : "";
  if (item.orderMode === "budget") {
    const gramsLabel = item.grams ? `~${formatGrams(item.grams)}` : "al monto";
    return `• ${gramsLabel} (${formatUsd(item.lineTotalUsd)}) ${item.productName}${cutSuffix}`;
  }
  if (item.orderMode === "weight") {
    return `• ${formatGrams(item.grams ?? 500)} ${item.productName}${cutSuffix} (${formatUsd(item.lineTotalUsd)})`;
  }
  const qty = item.quantity ?? 1;
  return `• ${qty}x ${item.productName} (${formatUsd(item.lineTotalUsd)})`;
}

export interface CustomerOrderMessageParams {
  orderCode: string;
  items: CartOrderItem[];
  fulfillment: "pickup" | "delivery";
  deliveryZoneLabel?: string;
  deliveryAddress?: string;
  totals: OrderTotals;
  paymentMethod: string;
  customerName: string;
  bcvRate: number | null;
  siteUrl?: string;
  runtimeOrigin?: string;
}

export function buildOrderWhatsAppMessage(params: CustomerOrderMessageParams): string {
  const trackingUrl = buildOrderTrackingUrl(
    params.orderCode,
    params.siteUrl,
    params.runtimeOrigin,
  );
  const itemsLines = params.items.map(formatCartItemLine).join("\n");

  const fulfillmentLines: string[] = [];
  if (params.fulfillment === "pickup") {
    fulfillmentLines.push("*Modalidad:* Retiro en tienda (Pickup)");
  } else {
    const feeText =
      params.totals.deliveryFeeUsd === null
        ? "tarifa por confirmar"
        : formatUsd(params.totals.deliveryFeeUsd);
    fulfillmentLines.push(
      `*Modalidad:* Delivery (${params.deliveryZoneLabel ?? "Zona"} — ${feeText})`,
    );
    if (params.deliveryAddress?.trim()) {
      fulfillmentLines.push(`*Dirección:* ${params.deliveryAddress.trim()}`);
    }
  }

  return [
    "¡Hola! Acabo de armar un pedido desde la web 🥩",
    "",
    `*Orden:* #${params.orderCode}`,
    `*Cliente:* ${params.customerName}`,
    `*Seguimiento:* ${trackingUrl}`,
    "",
    "*Detalle del pedido:*",
    itemsLines,
    "",
    ...fulfillmentLines,
    `*Total estimado:* ${formatOrderTotalSummary(params.totals, params.bcvRate)}`,
    `*Pago previsto:* ${params.paymentMethod}`,
    "",
    "Quedo atento(a) a la confirmación del peso final para transferir. [Ref: Web-Pedido]",
  ].join("\n");
}

export interface ReadyAlertMessageParams {
  customerName: string;
  orderCode: string;
  brandName: string;
  verifiedTotalUsd: number;
  bcvRate: number | null;
  pagoMovil: ButcherSiteConfig["payments"]["pagoMovil"];
  siteUrl?: string;
  runtimeOrigin?: string;
}

/**
 * Plantilla 2 (/despacho -> Cliente): Pedido listo con monto verificado en balanza,
 * equivalente en Bs. BCV cuando esté disponible y datos de Pago Móvil listos para transferir.
 */
export function buildReadyPickupAlertMessage(params: ReadyAlertMessageParams): string {
  const trackingUrl = buildOrderTrackingUrl(
    params.orderCode,
    params.siteUrl,
    params.runtimeOrigin,
  );
  const ves = convertUsdToVes(params.verifiedTotalUsd, params.bcvRate);
  const totalSummary =
    ves !== null
      ? `${formatUsd(params.verifiedTotalUsd)} / ${formatVes(ves)} BCV`
      : `${formatUsd(params.verifiedTotalUsd)} (${BCV_UNAVAILABLE_LABEL})`;

  return [
    `¡Hola ${params.customerName}! Tu pedido *#${params.orderCode}* en *${params.brandName}* ya está *LISTO PARA RETIRAR* ✅`,
    "",
    `*Monto final verificado en balanza:* ${totalSummary}`,
    `*Seguimiento:* ${trackingUrl}`,
    "",
    "*Datos para Pago Móvil:*",
    `Banco: ${params.pagoMovil.bank}`,
    `RIF: ${params.pagoMovil.rif}`,
    `Teléfono: ${params.pagoMovil.phone}`,
    "",
    "Puedes pasar por mostrador con tu código o enviar el capture por aquí para agilizar la entrega.",
  ].join("\n");
}

export interface OnTheWayAlertParams {
  customerName: string;
  orderCode: string;
  etaMinutes: string;
  verifiedTotalUsd?: number;
  bcvRate?: number | null;
  siteUrl?: string;
  runtimeOrigin?: string;
}

export function buildOnTheWayAlertMessage(params: OnTheWayAlertParams): string {
  const trackingUrl = buildOrderTrackingUrl(
    params.orderCode,
    params.siteUrl,
    params.runtimeOrigin,
  );
  const lines = [
    `¡Hola ${params.customerName}! 🛵 Tu pedido *#${params.orderCode}* ya va *EN CAMINO A DOMICILIO*.`,
    "",
    `*Tiempo estimado:* ${params.etaMinutes}`,
  ];

  if (typeof params.verifiedTotalUsd === "number" && params.verifiedTotalUsd > 0) {
    const ves = convertUsdToVes(params.verifiedTotalUsd, params.bcvRate);
    const amount =
      ves !== null
        ? `${formatUsd(params.verifiedTotalUsd)} / ${formatVes(ves)} BCV`
        : formatUsd(params.verifiedTotalUsd);
    lines.push(`*Monto verificado en balanza:* ${amount}`);
  }

  lines.push(
    `*Estado en vivo:* ${trackingUrl}`,
    "",
    "Por favor mantente atento(a) al teléfono para recibir al motorizado.",
  );

  return lines.join("\n");
}

/**
 * Generates the daily formatted WhatsApp Status / Broadcast price list.
 * Strictly excludes products with inStock === false.
 */
export function buildDailyPriceListForWhatsApp(
  config: ButcherSiteConfig,
  bcvRate: number | null,
  runtimeOrigin?: string,
): string {
  const inStockProducts = config.products.filter((p) => p.inStock);
  const categories = Object.keys(CATEGORY_TITLES) as ProductCategory[];

  const sections: string[] = [
    `🥩 *${config.brand.shortName.toUpperCase()} — ${config.brand.priceListLabel.toUpperCase()}*`,
    typeof bcvRate === "number" && bcvRate > 0
      ? `Tasa BCV hoy: Bs. ${bcvRate.toFixed(2)}`
      : BCV_UNAVAILABLE_LABEL,
    "",
  ];

  for (const cat of categories) {
    const items: ButcherProduct[] = inStockProducts.filter((p) => p.category === cat);
    if (items.length === 0) continue;

    sections.push(`*${CATEGORY_TITLES[cat]}*`);
    for (const item of items) {
      const unitLabel = item.saleMode === "weight" ? "/kg" : " c/u";
      const ves = convertUsdToVes(item.priceUsd, bcvRate);
      const vesSuffix = ves !== null ? ` (${formatVes(ves)})` : "";
      sections.push(`• ${item.name}: ${formatUsd(item.priceUsd)}${unitLabel}${vesSuffix}`);
    }
    sections.push("");
  }

  const url = resolveSiteUrl(config.brand.siteUrl, runtimeOrigin);
  sections.push(`📲 Haz tu pedido y síguelo en vivo: ${url}`);
  return sections.join("\n").trim();
}
