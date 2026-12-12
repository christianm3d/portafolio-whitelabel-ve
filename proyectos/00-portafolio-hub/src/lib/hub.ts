export interface LeadQuoteInput {
  businessType: string;
  need: string;
  city: string;
}

export function buildHubWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildLeadQuoteMessage(input: LeadQuoteInput): string {
  return [
    "¡Hola! Vi el portafolio de sitios web modulares y quiero cotizar una web para mi negocio 👋",
    "",
    `*Rubro:* ${input.businessType}`,
    `*Lo que necesito:* ${input.need}`,
    `*Ciudad:* ${input.city.trim() || "Venezuela"}`,
    "",
    "¿Podemos coordinar detalles y tiempos de entrega? [Ref: Portafolio-Hub]",
  ].join("\n");
}
