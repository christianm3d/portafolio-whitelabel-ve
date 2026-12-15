import type { LookbookItem } from "@/config/site.config";
import { formatUsd } from "@/lib/pricing";

const VE_LOCAL_MOBILE_REGEX = /^0?4(12|14|16|22|24|26)\d{7}$/;
const VE_INTL_MOBILE_REGEX = /^584(12|14|16|22|24|26)\d{7}$/;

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

/**
 * Resolves the canonical site URL from site.config.ts, falling back to runtime origin.
 */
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

export function buildDesignDeepLink(
  designId: string,
  configSiteUrl?: string,
  runtimeOrigin?: string,
): string {
  const base = resolveSiteUrl(configSiteUrl, runtimeOrigin);
  return base ? `${base}/?design=${encodeURIComponent(designId)}` : `/?design=${encodeURIComponent(designId)}`;
}

export interface LookbookBookingMessageParams {
  design?: Pick<LookbookItem, "id" | "code" | "title"> | null;
  techniqueLabel: string;
  lengthLabel: string;
  shapeLabel: string;
  addonsSummary: string;
  totalSummary: string;
  durationFormatted: string;
  depositSummary: string;
  preferredDay: string;
  preferredTurn: string;
  clientName: string;
  referenceUrl?: string;
  siteUrl?: string;
  runtimeOrigin?: string;
}

export function buildLookbookBookingMessage(params: LookbookBookingMessageParams): string {
  const lines = ["¡Hola! Quiero apartar una cita desde su catálogo 💅", ""];

  if (params.design) {
    lines.push(`*Diseño elegido:* #${params.design.code} – ${params.design.title}`);
    lines.push(
      `*Referencia:* ${buildDesignDeepLink(params.design.id, params.siteUrl, params.runtimeOrigin)}`,
    );
  }

  const externalRef = params.referenceUrl?.trim();
  if (externalRef) {
    lines.push(`*Referencia externa (Pinterest/IG):* ${externalRef}`);
  }

  lines.push(
    `*Técnica:* ${params.techniqueLabel}`,
    `*Forma y largo:* ${params.shapeLabel}, ${params.lengthLabel}`,
    `*Extras:* ${params.addonsSummary}`,
    "",
    `*Total estimado:* ${params.totalSummary}`,
    `*Duración aprox.:* ${params.durationFormatted}`,
    `*Abono para apartar:* ${params.depositSummary}`,
    "",
    `*Disponibilidad:* ${params.preferredDay} (${params.preferredTurn})`,
    `*Nombre:* ${params.clientName}`,
    "",
    "¿Tienen ese bloque libre para enviar el pago del abono? [Ref: Web-Lookbook]",
  );

  return lines.join("\n");
}

export interface InspoWhatsAppParams {
  techniqueLabel: string;
  lengthLabel: string;
  hasRemoval: string;
  preferredTurn: string;
}

export function buildInspoWhatsAppMessage(params: InspoWhatsAppParams): string {
  return [
    "¡Hola! 👋 Quisiera cotizar un diseño de inspiración (te adjunto la foto justo después de este mensaje).",
    "",
    `*Técnica que busco:* ${params.techniqueLabel}`,
    `*Largo deseado:* ${params.lengthLabel}`,
    `*¿Traigo sistema de otro salón?:* ${params.hasRemoval}`,
    `*Turno preferido:* ${params.preferredTurn}`,
    "",
    "¡Quedo atenta al presupuesto y disponibilidad! [Ref: Web-Bot-Inspo]",
  ].join("\n");
}

/**
 * Dynamically pluralizes favorite design count (1 vs 2-3).
 */
export function buildFavoritesWhatsAppMessage(
  favorites: Array<Pick<LookbookItem, "id" | "code" | "title" | "basePriceUsd">>,
  configSiteUrl?: string,
  runtimeOrigin?: string,
): string {
  const count = favorites.length;
  const heading =
    count === 1 ? "este diseño favorito" : `estos ${count} diseños favoritos`;

  const listLines = favorites.map((item, idx) => {
    const link = buildDesignDeepLink(item.id, configSiteUrl, runtimeOrigin);
    return `${idx + 1}. #${item.code} – ${item.title} (${formatUsd(item.basePriceUsd)}) ${link}`;
  });

  return [
    `¡Hola! Estuve viendo su catálogo y guardé ${heading} ✨`,
    "",
    ...listLines,
    "",
    "¿Cuál me recomiendas para mis uñas y qué disponibilidad tienen esta semana? [Ref: Web-Favoritos]",
  ].join("\n");
}
