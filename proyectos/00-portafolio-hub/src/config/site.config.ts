export interface DemoScreenCapture {
  id: string;
  label: string;
  caption: string;
  src: string;
  viewport: "desktop" | "mobile";
}

export interface DemoProjectSpec {
  id: "clinica" | "manicure" | "carniceria";
  number: string;
  name: string;
  niche: string;
  summary: string;
  accentHex: string;
  liveUrl: string;
  secondaryRoute?: {
    label: string;
    url: string;
  };
  videoSrc: string;
  videoPoster: string;
  videoDurationLabel: string;
  highlights: string[];
  captures: DemoScreenCapture[];
  sampleConfigSnippet: string;
  sampleWhatsAppPreview: string;
}

export const siteConfig = {
  brand: {
    name: "Estudio Web Modular",
    shortName: "Estudio Modular",
    heroHeadline: "Sitios web que agendan, cotizan y venden por WhatsApp",
    heroSubheadline:
      "Tres plataformas White-Label reales en Next.js pensadas para PyMEs de Venezuela, listas para adaptar a cualquier negocio en días.",
    city: "Venezuela",
    contactNote: "Marca neutral demostrable — configurable en 2 minutos desde site.config.ts.",
  },
  contact: {
    whatsappNumber: "584125550000",
    phoneDisplay: "0412-555-0000",
  },
  showreel: {
    src: "/videos/showreel-master.mp4",
    poster: "/captures/p1-hero.png",
    durationLabel: "0:15",
    caption: "Recorrido real de los 3 proyectos en escritorio y móvil",
  },
  projects: [
    {
      id: "clinica",
      number: "01",
      name: "Clínica Dental Aura",
      niche: "Salud y agendamiento",
      summary:
        "Catálogo dual USD / Bs. BCV, agendador de 3 pasos en hora de Caracas, pase digital Micro-3D con archivo .ics y panel /admin con recordatorios 1-clic.",
      accentHex: "#0D7A6F",
      liveUrl: process.env.NEXT_PUBLIC_CLINIC_URL || "http://localhost:3011",
      secondaryRoute: {
        label: "Abrir panel /admin",
        url: `${(process.env.NEXT_PUBLIC_CLINIC_URL || "http://localhost:3011").replace(/\/+$/, "")}/admin`,
      },
      videoSrc: "/videos/clip-clinica.mp4",
      videoPoster: "/captures/p1-hero.png",
      videoDurationLabel: "0:08",
      highlights: [
        "Conversor automático USD / Bs. BCV seguro",
        "Agendamiento sin choques de horario (UTC-4) + .ics 24h/2h",
        "Cuotas propias separadas de Cashea y panel /admin de recordatorios",
      ],
      captures: [
        {
          id: "hero",
          label: "Hero y BCV",
          caption: "Portada clínica con próximo cupo calculado en vivo y tasa oficial BCV.",
          src: "/captures/p1-hero.png",
          viewport: "desktop",
        },
        {
          id: "catalog",
          label: "Catálogo Bs. BCV",
          caption: "Cambio instantáneo entre dólares y bolívares BCV con financiamiento claro.",
          src: "/captures/p1-catalog.png",
          viewport: "desktop",
        },
        {
          id: "booking",
          label: "Pase Digital 3D",
          caption: "Reserva en 3 pasos con descarga .ics, Google Calendar y Pago Móvil 1-clic.",
          src: "/captures/p1-booking.png",
          viewport: "desktop",
        },
        {
          id: "admin",
          label: "Panel /admin",
          caption: "Cola operativa alineada para confirmar citas y enviar recordatorios a WhatsApp.",
          src: "/captures/p1-admin.png",
          viewport: "desktop",
        },
        {
          id: "mobile",
          label: "Vista móvil",
          caption: "Experiencia Mobile-First optimizada para 4G y barra inferior táctil.",
          src: "/captures/p1-mobile.png",
          viewport: "mobile",
        },
      ],
      sampleConfigSnippet: `brand: { name: "Clínica Dental Aura", zone: "Chacao" }\nbrandPrimary: "#0D7A6F"\nwhatsapp: "584125551234"`,
      sampleWhatsAppPreview:
        "¡Hola! Agendé *Limpieza Ultrasónica ($35)* para el Lun 14 dic, 8:30 AM. Código: AURA-1003 [Ref: Web-Agendador]",
    },
    {
      id: "manicure",
      number: "02",
      name: "Atelier Nude Nails",
      niche: "Belleza y Lookbook",
      summary:
        "Catálogo fotográfico filtrable por técnica y estilo, favoritos en localStorage, Drawer móvil nativo y cotizador transparente sin doble cobro.",
      accentHex: "#B85C3A",
      liveUrl: process.env.NEXT_PUBLIC_MANICURE_URL || "http://localhost:3012",
      videoSrc: "/videos/clip-manicure.mp4",
      videoPoster: "/captures/p2-hero.png",
      videoDurationLabel: "0:08",
      highlights: [
        "Lookbook visual con deep-links (?design=set-02) y favoritos",
        "Cotizador sin doble cobro para efectos incluidos y largos S/M/L",
        "Tiempo real en silla, abono con tope seguro y flujo de inspiración",
      ],
      captures: [
        {
          id: "hero",
          label: "Hero Editorial",
          caption: "Fotografía macro protagonista sobre piedra mineral y vidrio Dusk.",
          src: "/captures/p2-hero.png",
          viewport: "desktop",
        },
        {
          id: "lookbook",
          label: "Lookbook y Favoritos",
          caption: "Filtros por técnica/estilo y envío agrupado de favoritos a WhatsApp.",
          src: "/captures/p2-lookbook.png",
          viewport: "desktop",
        },
        {
          id: "quote",
          label: "Cotizador y Pase 3D",
          caption: "Cálculo real con retiro, largos S/M/L, Pago Móvil y aviso previo.",
          src: "/captures/p2-quote.png",
          viewport: "desktop",
        },
        {
          id: "mobile",
          label: "Vista móvil",
          caption: "Diseño táctil con barra inferior de Favoritos, Cotizar y Asistente.",
          src: "/captures/p2-mobile.png",
          viewport: "mobile",
        },
      ],
      sampleConfigSnippet: `brand: { name: "Atelier Nude Nails", zone: "Prebo" }\ncolorAccent: "oklch(49% 0.14 28)"\ndepositUsd: 10`,
      sampleWhatsAppPreview:
        "¡Hola! Quiero apartar *#SET-02 Micro French Nude* (Largo L + retiro: $39 / 2 h 25 min). [Ref: Web-Lookbook]",
    },
    {
      id: "carniceria",
      number: "03",
      name: "Corte Noble Carnicería",
      niche: "Alimentos y despacho",
      summary:
        "Lista diaria USD / Bs. BCV en tarjetas o tabla rápida, compra por gramos o por monto ($), seguimiento /pedido/[code] en vivo y consola /despacho.",
      accentHex: "#A63232",
      liveUrl: process.env.NEXT_PUBLIC_BUTCHER_URL || "http://localhost:3013",
      secondaryRoute: {
        label: "Abrir consola /despacho",
        url: `${(process.env.NEXT_PUBLIC_BUTCHER_URL || "http://localhost:3013").replace(/\/+$/, "")}/despacho`,
      },
      videoSrc: "/videos/clip-carniceria.mp4",
      videoPoster: "/captures/p3-hero.png",
      videoDurationLabel: "0:08",
      highlights: [
        "Modo dual: por gramos (150g a 2kg) o por presupuesto ($)",
        "Seguimiento en vivo de 4 pasos (/pedido/CAR-1002) con balanza",
        "Consola /despacho con copiador de Lista del Día para Estados de WhatsApp",
      ],
      captures: [
        {
          id: "hero",
          label: "Hero y BCV",
          caption: "Mostrador editorial con acceso inmediato a lista diaria y seguimiento.",
          src: "/captures/p3-hero.png",
          viewport: "desktop",
        },
        {
          id: "prices",
          label: "Lista de Precios",
          caption: "Buscador instantáneo, rubros, stock real y selector por gramos o monto.",
          src: "/captures/p3-prices.png",
          viewport: "desktop",
        },
        {
          id: "tracking",
          label: "Seguimiento #CAR",
          caption: "Estado en vivo sincronizado entre pestañas con boleta digital 3D.",
          src: "/captures/p3-tracking.png",
          viewport: "desktop",
        },
        {
          id: "despacho",
          label: "Consola /despacho",
          caption: "Ajuste de balanza, alertas 1-clic con Pago Móvil y lista para WhatsApp.",
          src: "/captures/p3-despacho.png",
          viewport: "desktop",
        },
        {
          id: "mobile",
          label: "Vista móvil",
          caption: "Carrito táctil siempre accesible para compras rápidas desde el teléfono.",
          src: "/captures/p3-mobile.png",
          viewport: "mobile",
        },
      ],
      sampleConfigSnippet: `brand: { name: "Corte Noble", zone: "Los Palos Grandes" }\ncolorAccent: "oklch(44% 0.165 24)"\ndeliveryEta: "35 a 50 min"`,
      sampleWhatsAppPreview:
        "¡Hola! Orden *#CAR-1003*: ~610 g ($5.00) Carne Molida (2 pasadas) + delivery por confirmar. [Ref: Web-Pedido]",
    },
  ] satisfies DemoProjectSpec[],
};
