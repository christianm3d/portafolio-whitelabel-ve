export type ProductCategory =
  | "res"
  | "pollo"
  | "cerdo"
  | "charcuteria"
  | "quesos"
  | "combos";

export interface ButcherProduct {
  id: string;
  category: ProductCategory;
  name: string;
  description: string;
  saleMode: "weight" | "unit";
  priceUsd: number;
  weightOptionsGrams?: number[];
  cutOptions?: string[];
  image: string;
  inStock: boolean;
  featured?: boolean;
}

export interface DeliveryZone {
  id: string;
  label: string;
  feeUsd: number | null;
}

export interface ButcherSiteConfig {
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
    priceListLabel: string;
    mapsUrl: string;
    wazeUrl: string;
    heroImage: string;
    heroImageAlt: string;
  };
  contact: {
    whatsappNumber: string;
    phoneDisplay: string;
    instagram: string;
  };
  schedule: {
    timezone: string;
    hoursLabel: string;
  };
  delivery: {
    enabled: boolean;
    etaMinutes: string;
    scaleToleranceNote: string;
    zones: DeliveryZone[];
  };
  payments: {
    methods: string[];
    pagoMovil: {
      bank: string;
      rif: string;
      phone: string;
      verificationNote: string;
    };
  };
  products: ButcherProduct[];
}

export const siteConfig: ButcherSiteConfig = {
  demoDisclaimer:
    "Datos demostrativos de portafolio. Precios por kilo, zonas de delivery, órdenes demo y Pago Móvil son configurables desde site.config.ts.",
  brand: {
    name: "Corte Noble Carnicería & Charcutería",
    shortName: "Corte Noble",
    tagline: "Cortes frescos picados al momento, charcutería rebanada al día y despacho rápido.",
    heroHeadline: "Cortes frescos al peso exacto, listos hoy",
    heroSubheadline:
      "Consulta nuestra lista vigente en USD o BCV, pide por gramos o por monto en Los Palos Grandes y sigue tu orden en vivo.",
    siteUrl: "https://cortenoble.demo.ve",
    city: "Caracas",
    zone: "Los Palos Grandes, 3ra Avenida",
    landmark: "Entre 2da y 3ra Transversal, a media cuadra de la plaza (estacionamiento frente al local)",
    priceListLabel: "Lista vigente hoy",
    mapsUrl: "https://maps.google.com/?q=Los+Palos+Grandes+Caracas",
    wazeUrl: "https://waze.com/ul?q=Los+Palos+Grandes+Caracas",
    heroImage: "/images/hero-butcher.jpg",
    heroImageAlt:
      "Cortes frescos de res, charcutería rebanada y queso blanco artesanal sobre mármol y papel de carnicero",
  },
  contact: {
    whatsappNumber: "584145551234",
    phoneDisplay: "0414-555-1234",
    instagram: "@cortenoble.demo",
  },
  schedule: {
    timezone: "America/Caracas",
    hoursLabel: "Lunes a sábado: 7:30 AM a 6:30 PM | Domingos: 8:00 AM a 2:00 PM",
  },
  delivery: {
    enabled: true,
    etaMinutes: "35 a 50 min",
    scaleToleranceNote:
      "Los cortes frescos pueden variar ±5% al pesar en balanza; confirmamos el monto exacto por WhatsApp antes de transferir.",
    zones: [
      { id: "chacao-lpg", label: "Chacao / Los Palos Grandes / Altamira", feeUsd: 2 },
      { id: "cafetal-mercedes", label: "El Cafetal / Las Mercedes / La Castellana", feeUsd: 3 },
      { id: "otras", label: "Otras zonas (delivery por confirmar)", feeUsd: null },
    ],
  },
  payments: {
    methods: [
      "Pago Móvil (Tasa BCV)",
      "Zelle",
      "Efectivo USD",
      "Binance Pay",
      "Punto de Venta / Biopago en tienda",
    ],
    pagoMovil: {
      bank: "Banesco (0134)",
      rif: "J-50234567-8",
      phone: "0414-555-1234",
      verificationNote:
        "Espera la confirmación del peso final en balanza por WhatsApp antes de transferir.",
    },
  },
  products: [
    {
      id: "solomo-cuerito",
      category: "res",
      name: "Solomo de Cuerito",
      description: "Corte tierno y limpio, ideal para plancha, sartén o parrilla.",
      saleMode: "weight",
      priceUsd: 9.8,
      weightOptionsGrams: [500, 1000, 2000],
      cutOptions: ["En bistec fino", "Grueso para parrilla", "Pieza entera"],
      image: "/products/res.jpg",
      inStock: true,
      featured: true,
    },
    {
      id: "carne-molida",
      category: "res",
      name: "Carne Molida de Primera",
      description: "Pulpa magra recién molida al momento de armar tu pedido.",
      saleMode: "weight",
      priceUsd: 8.2,
      weightOptionsGrams: [250, 500, 1000],
      cutOptions: ["Molida 1 vez (baja en grasa)", "Molida 2 veces (para hamburguesas)"],
      image: "/products/res.jpg",
      inStock: true,
    },
    {
      id: "punta-trasera-madurada",
      category: "res",
      name: "Punta Trasera Madurada",
      description: "Lote especial madurado 21 días para parrilla.",
      saleMode: "weight",
      priceUsd: 13.5,
      weightOptionsGrams: [1000, 2000],
      cutOptions: ["Pieza entera", "Medallones de 3 cm"],
      image: "/products/res.jpg",
      inStock: false,
    },
    {
      id: "pechuga-filete",
      category: "pollo",
      name: "Pechuga de Pollo sin Hueso",
      description: "Fresca y limpia, lista para milanesa, plancha o mechar.",
      saleMode: "weight",
      priceUsd: 6.2,
      weightOptionsGrams: [500, 1000, 2000],
      cutOptions: ["En milanesas finas", "En cubos / tiras", "Entera"],
      image: "/products/pollo-cerdo.jpg",
      inStock: true,
    },
    {
      id: "chuleta-ahumada",
      category: "cerdo",
      name: "Chuleta Ahumada de Cerdo",
      description: "Ahumado suave artesanal con corte parejo.",
      saleMode: "weight",
      priceUsd: 8.9,
      weightOptionsGrams: [500, 1000],
      cutOptions: ["Corte estándar (1.5 cm)", "Corte fino"],
      image: "/products/pollo-cerdo.jpg",
      inStock: true,
    },
    {
      id: "jamon-pierna",
      category: "charcuteria",
      name: "Jamón de Pierna Superior",
      description: "Rebanado al momento para conservar frescura y textura.",
      saleMode: "weight",
      priceUsd: 10.5,
      weightOptionsGrams: [150, 250, 500, 1000],
      cutOptions: ["Rebanado fino (sándwich)", "Rebanado medio", "En trozo / cubos"],
      image: "/products/charcuteria-combo.jpg",
      inStock: true,
    },
    {
      id: "queso-paisa",
      category: "quesos",
      name: "Queso Blanco Pasteurizado",
      description: "Fresco, firme y bajo en sal, ideal para arepas o rallar.",
      saleMode: "weight",
      priceUsd: 9.2,
      weightOptionsGrams: [250, 500, 1000],
      cutOptions: ["Rebanado", "En bloque para rallar"],
      image: "/products/charcuteria-combo.jpg",
      inStock: true,
    },
    {
      id: "combo-parrillero",
      category: "combos",
      name: "Combo Parrillero (3 kg)",
      description: "1 kg Solomo + 1 kg Punta Trasera + 500g Chorizo Artesanal + 500g Pollo.",
      saleMode: "unit",
      priceUsd: 29,
      image: "/products/res.jpg",
      inStock: true,
      featured: true,
    },
    {
      id: "combo-familiar",
      category: "combos",
      name: "Combo Familiar Semanal (4 kg)",
      description: "1 kg Molida + 1 kg Pechuga + 1 kg Bistec + 500g Jamón + 500g Queso Blanco.",
      saleMode: "unit",
      priceUsd: 34,
      image: "/products/charcuteria-combo.jpg",
      inStock: true,
      featured: true,
    },
  ],
};
