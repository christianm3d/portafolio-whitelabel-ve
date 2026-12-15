import type { AtelierPaletteId } from "@/lib/palette";

export type NailTechnique =
  | "rubber-base"
  | "semipermanente"
  | "soft-gel"
  | "acrilico"
  | "pedicure";

export type NailStyle = "clean" | "french" | "chrome" | "nail-art";
export type NailLength = "S" | "M" | "L";
export type NailShape = "cuadrada" | "ovalada" | "almendrada" | "stiletto";

export interface LookbookThemeVariant {
  image: string;
  title?: string;
  description?: string;
}

export interface LookbookItem {
  id: string;
  code: string;
  title: string;
  technique: NailTechnique;
  style: NailStyle;
  basePriceUsd: number;
  durationMin: number;
  image: string;
  themeVariants?: Partial<Record<AtelierPaletteId, LookbookThemeVariant>>;
  lengthIncluded: NailLength;
  includedAddonIds?: string[];
  description: string;
}

export interface BaseServiceItem {
  id: NailTechnique | "mantenimiento";
  name: string;
  priceUsd: number;
  durationMin: number;
}

export interface AddonItem {
  id: string;
  label: string;
  priceUsd: number;
  durationMin: number;
  perNail?: boolean;
}

export interface LengthSurcharge {
  label: string;
  shortLabel: string;
  extraUsd: number;
  extraMin: number;
}

export interface PinterestMoodboardItem {
  id: string;
  title: string;
  subtitle: string;
  pinsCountLabel: string;
  image: string;
  pinterestUrl: string;
  recommendedDesignId: string;
}

export interface SocialPostItem {
  id: string;
  platform: "instagram" | "tiktok";
  platformLabel: string;
  metricLabel: string;
  title: string;
  image: string;
  postUrl: string;
  linkedDesignId: string;
}

export interface ManicureSiteConfig {
  demoDisclaimer: string;
  brand: {
    name: string;
    shortName: string;
    tagline: string;
    heroHeadline: string;
    heroSubheadline: string;
    siteUrl: string;
    city: string;
    zone: string;
    landmark: string;
    homeServiceAvailable: boolean;
    mapsUrl: string;
    wazeUrl: string;
    heroImage: string;
    heroImagesByPalette: Record<AtelierPaletteId, string>;
    heroImageAlt: string;
  };
  contact: {
    whatsappNumber: string;
    phoneDisplay: string;
    instagram: string;
    instagramUrl: string;
    tiktok: string;
    tiktokUrl: string;
    pinterestUrl: string;
  };
  schedule: {
    timezone: string;
    hoursLabel: string;
    nextAvailabilityNote: string;
    turns: Array<{ id: string; label: string }>;
  };
  policies: {
    depositType: "fixed" | "percent";
    depositValue: number;
    gracePeriodMin: number;
    rescheduleHoursNotice: number;
    hygieneNote: string;
  };
  payments: {
    methods: string[];
    pagoMovil: {
      bank: string;
      idDocument: string;
      phone: string;
      verificationNote: string;
    };
  };
  shapes: Array<{ id: NailShape; label: string; hint: string }>;
  lengthSurcharges: Record<NailLength, LengthSurcharge>;
  baseServices: BaseServiceItem[];
  addons: AddonItem[];
  lookbook: LookbookItem[];
  pinterestMoodboards: PinterestMoodboardItem[];
  socialPosts: SocialPostItem[];
}

export const siteConfig: ManicureSiteConfig = {
  demoDisclaimer:
    "Datos demostrativos de portafolio. Catálogo, tarifas, políticas y datos de Pago Móvil son configurables desde site.config.ts.",
  brand: {
    name: "Atelier Nude Nails",
    shortName: "Atelier Nude",
    tagline: "Manicure rusa, sistemas ligeros y acabados limpios que duran 4 semanas.",
    heroHeadline: "Manicure limpia, precisa y a tu medida",
    heroSubheadline:
      "Explora nuestro catálogo en Valencia, calcula el precio real con extras en USD o BCV y aparta tu turno en segundos.",
    siteUrl: "https://ateliernude.demo.ve",
    city: "Valencia",
    zone: "Prebo, Av. Andrés Eloy Blanco",
    landmark: "CC Shopping Center, Nivel Mezzanina, Local 14 (estacionamiento techado)",
    homeServiceAvailable: false,
    mapsUrl: "https://maps.google.com/?q=Prebo+Valencia",
    wazeUrl: "https://waze.com/ul?q=Prebo+Valencia",
    heroImage: "/themes/rosa-antigua/hero.webp",
    heroImagesByPalette: {
      "rosa-antigua": "/themes/rosa-antigua/hero.webp",
      espresso: "/themes/espresso/hero.webp",
      salvia: "/themes/salvia/hero.webp",
    },
    heroImageAlt:
      "Primer plano editorial de manos con manicure nude almendrada recién realizada bajo luz natural cálida",
  },
  contact: {
    whatsappNumber: "584225551234",
    phoneDisplay: "0422-555-1234",
    instagram: "@ateliernude.demo",
    instagramUrl: "https://www.instagram.com/",
    tiktok: "@ateliernude.demo",
    tiktokUrl: "https://www.tiktok.com/",
    pinterestUrl: "https://www.pinterest.com/search/pins/?q=clean%20nude%20manicure",
  },
  schedule: {
    timezone: "America/Caracas",
    hoursLabel: "Martes a sábado: 9:00 AM a 6:30 PM",
    nextAvailabilityNote: "Cupos esta semana: Mañana y Jueves",
    turns: [
      { id: "am", label: "Mañana (9:00 AM a 12:30 PM)" },
      { id: "pm", label: "Tarde (2:00 PM a 6:30 PM)" },
    ],
  },
  policies: {
    depositType: "fixed",
    depositValue: 10,
    gracePeriodMin: 15,
    rescheduleHoursNotice: 24,
    hygieneNote:
      "Instrumental esterilizado en autoclave por clienta y limas desechables de un solo uso.",
  },
  payments: {
    methods: [
      "Pago Móvil (Tasa BCV)",
      "Zelle",
      "Efectivo USD",
      "Binance Pay",
      "Cashea",
    ],
    pagoMovil: {
      bank: "Mercantil (0105)",
      idDocument: "V-26.450.120",
      phone: "0422-555-1234",
      verificationNote: "Confirma primero disponibilidad por WhatsApp antes de transferir.",
    },
  },
  shapes: [
    { id: "cuadrada", label: "Cuadrada", hint: "Bordes rectos clásicos" },
    { id: "ovalada", label: "Ovalada", hint: "Punta suave redondeada" },
    { id: "almendrada", label: "Almendrada", hint: "Estilizada y natural" },
    { id: "stiletto", label: "Stiletto", hint: "Punta fina y alargada" },
  ],
  lengthSurcharges: {
    S: { label: "Corto (S)", shortLabel: "S", extraUsd: 0, extraMin: 0 },
    M: { label: "Mediano (M)", shortLabel: "M", extraUsd: 4, extraMin: 10 },
    L: { label: "Largo (L)", shortLabel: "L", extraUsd: 8, extraMin: 20 },
  },
  baseServices: [
    { id: "semipermanente", name: "Manicure Rusa + Semipermanente", priceUsd: 16, durationMin: 60 },
    { id: "rubber-base", name: "Nivelación con Rubber Base", priceUsd: 20, durationMin: 75 },
    { id: "soft-gel", name: "Extensiones en Soft Gel", priceUsd: 26, durationMin: 95 },
    { id: "acrilico", name: "Esculpidas en Acrílico", priceUsd: 32, durationMin: 120 },
    { id: "mantenimiento", name: "Mantenimiento / Retoque", priceUsd: 22, durationMin: 90 },
    { id: "pedicure", name: "Pedicure Spa + Semipermanente", priceUsd: 18, durationMin: 60 },
  ],
  addons: [
    { id: "retiro-propio", label: "Retiro de trabajo nuestro", priceUsd: 0, durationMin: 15 },
    { id: "retiro-otro", label: "Retiro de otro salón", priceUsd: 5, durationMin: 25 },
    { id: "french", label: "Francesa clásica o micro-french", priceUsd: 4, durationMin: 15 },
    { id: "chrome", label: "Efecto Glazed / Chrome perlado", priceUsd: 4, durationMin: 10 },
    { id: "nail-art", label: "Diseño a mano alzada (por uña)", priceUsd: 2, durationMin: 8, perNail: true },
  ],
  lookbook: [
    {
      id: "set-01",
      code: "SET-01",
      title: "Milky Glazed Almendrada",
      technique: "rubber-base",
      style: "chrome",
      basePriceUsd: 24,
      durationMin: 85,
      image: "/themes/rosa-antigua/set-01.webp",
      themeVariants: {
        "rosa-antigua": {
          image: "/themes/rosa-antigua/set-01.webp",
          title: "Blush Milky Almendrada",
          description: "Base rosa lechosa traslúcida con acabado glaseado luminoso sobre uña natural nivelada.",
        },
        espresso: {
          image: "/themes/espresso/set-01.webp",
          title: "Milky Glazed Perla",
          description: "Base marfil traslúcida con efecto perlado glaseado sobre uña natural nivelada.",
        },
        salvia: {
          image: "/themes/salvia/set-01.webp",
          title: "Sheer Nude Botánico",
          description: "Acabado natural traslúcido de brillo espejo sobre manicure rusa limpia.",
        },
      },
      lengthIncluded: "S",
      includedAddonIds: ["chrome"],
      description: "Base lechosa traslúcida con efecto perlado glaseado sobre uña natural nivelada.",
    },
    {
      id: "set-02",
      code: "SET-02",
      title: "Micro French Nude",
      technique: "soft-gel",
      style: "french",
      basePriceUsd: 30,
      durationMin: 110,
      image: "/themes/rosa-antigua/set-02.webp",
      themeVariants: {
        "rosa-antigua": {
          image: "/themes/rosa-antigua/set-02.webp",
          title: "Baby Boomer Rosa Soft",
          description: "Degradado suave rosa empolvado a punta lechosa sobre Soft Gel almendrado.",
        },
        espresso: {
          image: "/themes/espresso/set-02.webp",
          title: "Micro French Nude",
          description: "Extensiones en Soft Gel mediano con línea francesa ultrafina sobre base piel.",
        },
        salvia: {
          image: "/themes/salvia/set-02.webp",
          title: "Micro French Natural",
          description: "Línea francesa delicada sobre base neutra cálida y estructura Soft Gel ligera.",
        },
      },
      lengthIncluded: "M",
      includedAddonIds: ["french"],
      description: "Extensiones en Soft Gel mediano con línea francesa ultrafina sobre base piel.",
    },
    {
      id: "set-03",
      code: "SET-03",
      title: "Espresso Clean Gloss",
      technique: "semipermanente",
      style: "clean",
      basePriceUsd: 16,
      durationMin: 60,
      image: "/themes/rosa-antigua/set-03.webp",
      themeVariants: {
        "rosa-antigua": {
          image: "/themes/rosa-antigua/set-03.webp",
          title: "Cereza Vino Gloss",
          description: "Manicure rusa detallada en rojo vino profundo con top coat de alto brillo.",
        },
        espresso: {
          image: "/themes/espresso/set-03.webp",
          title: "Espresso Clean Gloss",
          description: "Manicure rusa detallada en tono espresso profundo con top coat de alto brillo.",
        },
        salvia: {
          image: "/themes/salvia/set-03.webp",
          title: "Oliva Salvia Mate",
          description: "Tono verde salvia profundo en acabado terciopelo mate sobre estructura estilizada.",
        },
      },
      lengthIncluded: "S",
      description: "Manicure rusa detallada en tono espresso profundo con top coat de alto brillo.",
    },
    {
      id: "set-04",
      code: "SET-04",
      title: "Aura Terracota Soft",
      technique: "soft-gel",
      style: "nail-art",
      basePriceUsd: 32,
      durationMin: 115,
      image: "/themes/rosa-antigua/set-04.webp",
      themeVariants: {
        "rosa-antigua": {
          image: "/themes/rosa-antigua/set-04.webp",
          title: "Ciruela Velvet Mate",
          description: "Tono ciruela borgoña en acabado terciopelo mate sobre Soft Gel almendrado mediano.",
        },
        espresso: {
          image: "/themes/espresso/set-04.webp",
          title: "Nude Geométrico & Oro",
          description: "Líneas geométricas finas en oro y micro-perlas sobre base nude traslúcida.",
        },
        salvia: {
          image: "/themes/salvia/set-04.webp",
          title: "Salvia Swirl Botánico",
          description: "Trazos orgánicos a mano alzada en blanco crema sobre base verde salvia suave.",
        },
      },
      lengthIncluded: "M",
      includedAddonIds: ["nail-art"],
      description: "Efecto aura difuminado en terracota suave sobre Soft Gel almendrado mediano.",
    },
  ],
  pinterestMoodboards: [
    {
      id: "clean-office",
      title: "Clean & Oficina",
      subtitle: "Bases lechosas, nudes traslúcidos y largos cortos cómodos para el día a día.",
      pinsCountLabel: "40+ ideas",
      image: "/editorial/mood-clean.webp",
      pinterestUrl: "https://www.pinterest.com/search/pins/?q=clean%20girl%20milky%20nude%20nails",
      recommendedDesignId: "set-01",
    },
    {
      id: "french-bridal",
      title: "French & Novias",
      subtitle: "Baby boomer, micro-french delicada y acabados perlados para eventos.",
      pinsCountLabel: "55+ ideas",
      image: "/editorial/mood-french.webp",
      pinterestUrl: "https://www.pinterest.com/search/pins/?q=micro%20french%20almond%20nails%20bridal",
      recommendedDesignId: "set-02",
    },
    {
      id: "deep-tones",
      title: "Tonos Profundos",
      subtitle: "Espresso, vino cereza, ciruela y oliva mate de alto impacto.",
      pinsCountLabel: "35+ ideas",
      image: "/editorial/mood-deep.webp",
      pinterestUrl: "https://www.pinterest.com/search/pins/?q=dark%20cherry%20espresso%20almond%20nails",
      recommendedDesignId: "set-03",
    },
    {
      id: "minimal-art",
      title: "Nail Art Delicado",
      subtitle: "Líneas geométricas en oro, trazos botánicos y detalles sutiles a mano alzada.",
      pinsCountLabel: "45+ ideas",
      image: "/editorial/mood-art.webp",
      pinterestUrl: "https://www.pinterest.com/search/pins/?q=minimalist%20gold%20line%20nude%20nail%20art",
      recommendedDesignId: "set-04",
    },
  ],
  socialPosts: [
    {
      id: "social-01",
      platform: "instagram",
      platformLabel: "Instagram Reel",
      metricLabel: "18.4k",
      title: "Efecto glazed perlado sobre Rubber Base",
      image: "/social/post-01.webp",
      postUrl: "https://www.instagram.com/reels/",
      linkedDesignId: "set-01",
    },
    {
      id: "social-02",
      platform: "tiktok",
      platformLabel: "TikTok · ASMR",
      metricLabel: "42.1k",
      title: "Manicure rusa limpia y nivelación sin calor",
      image: "/social/post-02.webp",
      postUrl: "https://www.tiktok.com/discover/russian-manicure",
      linkedDesignId: "set-02",
    },
    {
      id: "social-03",
      platform: "instagram",
      platformLabel: "Instagram Reel",
      metricLabel: "11.9k",
      title: "Acabado chrome chocolate paso a paso",
      image: "/social/post-03.webp",
      postUrl: "https://www.instagram.com/reels/",
      linkedDesignId: "set-03",
    },
    {
      id: "social-04",
      platform: "tiktok",
      platformLabel: "TikTok",
      metricLabel: "29.6k",
      title: "Cereza gloss: el tono más pedido del mes",
      image: "/social/post-04.webp",
      postUrl: "https://www.tiktok.com/discover/cherry-nails",
      linkedDesignId: "set-04",
    },
  ],
};

export function resolveLookbookForPalette(
  item: LookbookItem,
  palette: AtelierPaletteId,
): LookbookItem {
  const variant = item.themeVariants?.[palette];
  if (!variant) return item;
  return {
    ...item,
    image: variant.image,
    title: variant.title ?? item.title,
    description: variant.description ?? item.description,
  };
}
