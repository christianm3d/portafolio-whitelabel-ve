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
    src: "/videos/showreel-master.mp4?v=3",
    poster: "/captures/p1-hero.png?v=2",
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
      videoSrc: "/videos/clip-clinica.mp4?v=2",
      videoPoster: "/captures/p1-hero.png?v=2",
      videoDurationLabel: "0:08",
      highlights: [
        "Conversor automático USD / Bs. BCV seguro",
        "Agendamiento sin choques de horario (UTC-4) + .ics 24h/2h",
        "Cuotas propias separadas de Cashea y panel /admin de recordatorios",
      ],
      captures: [
        {
          id: "hero",
          label: "Hero",
          caption: "Portada clínica con próximo cupo calculado en vivo y tasa oficial BCV.",
          src: "/captures/p1-hero.png?v=2",
          viewport: "desktop",
        },
        {
          id: "catalog",
          label: "Catálogo",
          caption: "Cambio instantáneo entre dólares y bolívares BCV con financiamiento claro.",
          src: "/captures/p1-catalog.png?v=2",
          viewport: "desktop",
        },
        {
          id: "booking",
          label: "Pase 3D",
          caption: "Reserva en 3 pasos con descarga .ics, Google Calendar y Pago Móvil 1-clic.",
          src: "/captures/p1-booking.png?v=2",
          viewport: "desktop",
        },
        {
          id: "admin",
          label: "/admin",
          caption: "Cola operativa alineada para confirmar citas y enviar recordatorios a WhatsApp.",
          src: "/captures/p1-admin.png?v=2",
          viewport: "desktop",
        },
        {
          id: "mobile",
          label: "Móvil",
          caption: "Experiencia Mobile-First optimizada para 4G y barra inferior táctil.",
          src: "/captures/p1-mobile.png?v=2",
          viewport: "mobile",
        },
      ],
      sampleConfigSnippet: `brand: "Clínica Dental Aura"\nzone: "Chacao, Caracas"\naccent: "#0D7A6F"\nwhatsapp: "584125551234"`,
      sampleWhatsAppPreview:
        "¡Hola! Agendé *Limpieza Ultrasónica ($35)* para el Lun 14 dic, 8:30 AM. Código: AURA-1003 [Ref: Web-Agendador]",
    },
    {
      id: "manicure",
      number: "02",
      name: "Atelier Nude Nails",
      niche: "Editorial Beauty & Lookbook",
      summary:
        "Estética editorial de lujo con 3 paletas en vivo (Rosa Antigua, Espresso y Salvia), Lookbook bento asimétrico con dock de favoritos y cotizador con iconos dinámicos de uñas.",
      accentHex: "#8C535B",
      liveUrl: process.env.NEXT_PUBLIC_MANICURE_URL || "http://localhost:3012",
      videoSrc: "/videos/clip-manicure.mp4?v=3",
      videoPoster: "/captures/p2-hero.png?v=3",
      videoDurationLabel: "0:08",
      highlights: [
        "3 paletas editoriales en vivo (Rosa Antigua, Espresso y Salvia) desde el Navbar",
        "Lookbook bento 7/5 con dock flotante de favoritos y envío directo al cotizador (+)",
        "Iconos SVG dinámicos de 4 formas de uña sincronizados con los largos S/M/L y ficha N99°",
      ],
      captures: [
        {
          id: "hero",
          label: "Hero",
          caption: "Escenario editorial en Rosa Antigua con ficha flotante de cupos, BCV y abono.",
          src: "/captures/p2-hero.png?v=3",
          viewport: "desktop",
        },
        {
          id: "lookbook",
          label: "Lookbook",
          caption: "Paleta Salvia con grilla bento asimétrica, tabs editoriales y dock de favoritos.",
          src: "/captures/p2-lookbook.png?v=3",
          viewport: "desktop",
        },
        {
          id: "quote",
          label: "Cotizador",
          caption: "Iconos SVG dinámicos (Cuadrada, Ovalada, Almendrada, Stiletto) y ficha-recibo en vivo.",
          src: "/captures/p2-quote.png?v=3",
          viewport: "desktop",
        },
        {
          id: "mobile",
          label: "Móvil",
          caption: "Vista móvil en paleta Espresso con selector circular y barra inferior táctil.",
          src: "/captures/p2-mobile.png?v=3",
          viewport: "mobile",
        },
      ],
      sampleConfigSnippet: `brand: "Atelier Nude Nails"\nzone: "Prebo, Valencia"\npalettes: ["rosa-antigua", "espresso", "salvia"]\ndepositUsd: 10`,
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
      videoSrc: "/videos/clip-carniceria.mp4?v=2",
      videoPoster: "/captures/p3-hero.png?v=2",
      videoDurationLabel: "0:08",
      highlights: [
        "Modo dual: por gramos (150g a 2kg) o por presupuesto ($)",
        "Seguimiento en vivo de 4 pasos (/pedido/CAR-1002) con balanza",
        "Consola /despacho con copiador de Lista del Día para Estados de WhatsApp",
      ],
      captures: [
        {
          id: "hero",
          label: "Hero",
          caption: "Mostrador editorial con acceso inmediato a lista diaria y seguimiento.",
          src: "/captures/p3-hero.png?v=2",
          viewport: "desktop",
        },
        {
          id: "prices",
          label: "Precios",
          caption: "Buscador instantáneo, rubros, stock real y selector por gramos o monto.",
          src: "/captures/p3-prices.png?v=2",
          viewport: "desktop",
        },
        {
          id: "tracking",
          label: "/pedido",
          caption: "Estado en vivo sincronizado entre pestañas con boleta digital 3D.",
          src: "/captures/p3-tracking.png?v=2",
          viewport: "desktop",
        },
        {
          id: "despacho",
          label: "/despacho",
          caption: "Ajuste de balanza, alertas 1-clic con Pago Móvil y lista para WhatsApp.",
          src: "/captures/p3-despacho.png?v=2",
          viewport: "desktop",
        },
        {
          id: "mobile",
          label: "Móvil",
          caption: "Carrito táctil siempre accesible para compras rápidas desde el teléfono.",
          src: "/captures/p3-mobile.png?v=2",
          viewport: "mobile",
        },
      ],
      sampleConfigSnippet: `brand: "Corte Noble"\nzone: "Los Palos Grandes"\naccent: "oklch(44% 0.165 24)"\ndeliveryEta: "35 a 50 min"`,
      sampleWhatsAppPreview:
        "¡Hola! Orden *#CAR-1003*: ~610 g ($5.00) Carne Molida (2 pasadas) + delivery por confirmar. [Ref: Web-Pedido]",
    },
  ] satisfies DemoProjectSpec[],
};
