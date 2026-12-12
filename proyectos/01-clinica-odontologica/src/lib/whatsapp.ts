import type { ClinicSiteConfig, DentalService } from "@/config/site.config";

const VE_LOCAL_MOBILE_REGEX = /^0?4(12|14|16|22|24|26)\d{7}$/;
const VE_INTL_MOBILE_REGEX = /^584(12|14|16|22|24|26)\d{7}$/;

/**
 * Validates Venezuelan mobile numbers across all active carrier prefixes:
 * 0412, 0414, 0416, 0422, 0424, 0426 (with or without leading 0 or +58/58).
 */
export function isValidVenezuelanMobile(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  return VE_LOCAL_MOBILE_REGEX.test(digits) || VE_INTL_MOBILE_REGEX.test(digits);
}

/**
 * Normalizes a valid Venezuelan mobile number into wa.me format (e.g., 584225551234).
 * Returns null if the number is not a valid Venezuelan mobile line.
 */
export function normalizeVePhoneToWa(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (VE_INTL_MOBILE_REGEX.test(digits)) {
    return digits;
  }
  if (VE_LOCAL_MOBILE_REGEX.test(digits)) {
    const withoutLeadingZero = digits.startsWith("0") ? digits.slice(1) : digits;
    return `58${withoutLeadingZero}`;
  }
  return null;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const normalized = normalizeVePhoneToWa(phone) ?? phone.replace(/\D/g, "");
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export interface BookingWhatsAppParams {
  bookingCode: string;
  patientName: string;
  serviceName: string;
  priceSummary: string;
  specialistName: string;
  dateFormatted: string;
  timeFormatted: string;
  paymentMethod: string;
}

export function buildBookingWhatsAppMessage(params: BookingWhatsAppParams): string {
  return [
    "¡Hola! Acabo de agendar una cita desde la web 🦷",
    "",
    `*Código:* ${params.bookingCode}`,
    `*Paciente:* ${params.patientName}`,
    `*Servicio:* ${params.serviceName} (${params.priceSummary})`,
    `*Especialista:* ${params.specialistName}`,
    `*Fecha:* ${params.dateFormatted}`,
    `*Hora:* ${params.timeFormatted}`,
    `*Método de pago previsto:* ${params.paymentMethod}`,
    "",
    "Quedo atento(a) para confirmar. [Ref: Web-Agendador]",
  ].join("\n");
}

export interface UrgencyWhatsAppParams {
  patientName: string;
  symptom: string;
  sinceWhen: string;
}

export function buildUrgencyWhatsAppMessage(params: UrgencyWhatsAppParams): string {
  return [
    "🚨 *SOLICITUD DE URGENCIA DENTAL*",
    "",
    "Hola, necesito atención prioritaria hoy.",
    `*Síntoma:* ${params.symptom}`,
    `*Desde cuándo:* ${params.sinceWhen}`,
    `*Nombre:* ${params.patientName}`,
    "",
    "¿Tienen disponibilidad para verme hoy? [Ref: Web-Urgencia]",
  ].join("\n");
}

export function buildBotServiceWhatsAppMessage(
  service: Pick<DentalService, "name" | "clinicInstallments" | "casheaEligible">,
  priceSummary: string,
): string {
  const financingParts: string[] = [];
  if (service.clinicInstallments?.enabled) {
    financingParts.push("cuotas propias de la clínica");
  }
  if (service.casheaEligible) {
    financingParts.push("Cashea");
  }

  const financingNote =
    financingParts.length > 0
      ? ` y me interesa consultar por ${financingParts.join(" o ")}`
      : "";

  return `Hola 👋 Vi en su página el servicio de *${service.name} (${priceSummary})*${financingNote}. ¿Me podrían indicar disponibilidad esta semana? [Ref: Web-Bot]`;
}

export interface AdminReminderParams {
  patientName: string;
  brandName: string;
  dateFormatted: string;
  timeFormatted: string;
  serviceName: string;
  landmark: string;
}

export function buildAdminReminderWhatsAppMessage(params: AdminReminderParams): string {
  return [
    `¡Hola ${params.patientName}! 👋 Te recordamos tu cita en *${params.brandName}*:`,
    "",
    `📅 *${params.dateFormatted}*`,
    `⏰ *${params.timeFormatted}*`,
    `🦷 *${params.serviceName}*`,
    `📍 ${params.landmark}`,
    "",
    "Por favor responde *SÍ* para confirmar tu cupo o avísanos si necesitas reprogramar. ¡Te esperamos!",
  ].join("\n");
}

export function buildQuickUrgencyUrl(config: ClinicSiteConfig): string {
  return buildWhatsAppUrl(
    config.contact.whatsappNumber,
    buildUrgencyWhatsAppMessage({
      patientName: "Paciente desde la web",
      symptom: "Dolor dental agudo / urgencia",
      sinceWhen: "Hoy",
    }),
  );
}
