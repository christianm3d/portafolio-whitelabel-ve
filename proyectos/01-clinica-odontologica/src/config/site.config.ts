export type ServiceCategory = "preventiva" | "estetica" | "ortodoncia" | "urgencias";

export interface ClinicInstallments {
  enabled: boolean;
  initialPercent: number;
  count: number;
}

export interface DentalService {
  id: string;
  category: ServiceCategory;
  name: string;
  shortDesc: string;
  durationMin: number;
  priceUsd: number;
  isStartingPrice?: boolean;
  popular?: boolean;
  clinicInstallments?: ClinicInstallments;
  casheaEligible?: boolean;
}

export interface ClinicSpecialist {
  id: string;
  name: string;
  role: string;
  cov: string;
  experience: string;
  avatar: string;
  categories: ServiceCategory[];
}

export interface DaySchedule {
  open: string; // HH:mm 24h
  close: string; // HH:mm 24h
}

export interface ClinicFaq {
  id: string;
  question: string;
  answer: string;
}

export interface ClinicSiteConfig {
  demoDisclaimer: string;
  brand: {
    name: string;
    shortName: string;
    tagline: string;
    heroHeadline: string;
    heroSubheadline: string;
    covRegistration: string;
    siteUrl: string;
    city: string;
    zone: string;
    landmark: string;
    mapsUrl: string;
    wazeUrl: string;
    heroImage: string;
    heroImageAlt: string;
  };
  contact: {
    whatsappNumber: string; // International format without '+'
    phoneDisplay: string;
    instagram: string;
    email: string;
  };
  schedule: {
    timezone: string;
    slotIntervalMin: number;
    summaryLines: string[];
    /** 0 = Sunday ... 6 = Saturday */
    weeklyHours: Record<number, DaySchedule | null>;
  };
  payments: {
    methods: string[];
    financingOptions: {
      clinicInstallmentsLabel: string;
      casheaAccepted: boolean;
      casheaLabel: string;
    };
    pagoMovil: {
      bank: string;
      rif: string;
      phone: string;
      verificationNote: string;
    };
  };
  team: ClinicSpecialist[];
  services: DentalService[];
  faqs: ClinicFaq[];
}

export const siteConfig: ClinicSiteConfig = {
  demoDisclaimer:
    "Datos demostrativos de portafolio. Nombres, tarifas, registro COV y disponibilidad son ejemplos configurables desde site.config.ts.",
  brand: {
    name: "Clínica Dental Aura",
    shortName: "Dental Aura",
    tagline: "Odontología moderna, sin prisas y con presupuesto transparente.",
    heroHeadline: "Odontología precisa, sin dolor ni esperas",
    heroSubheadline:
      "Diagnóstico claro en USD o bolívares BCV y cita reservada en menos de un minuto en Chacao.",
    covRegistration: "COV #18.420 (Demo)",
    siteUrl: "https://auradental.demo.ve",
    city: "Caracas",
    zone: "Chacao, Av. Francisco de Miranda",
    landmark: "Torre Cristal, Piso 4, frente al CC Lido (estacionamiento público en sótano)",
    mapsUrl: "https://maps.google.com/?q=Chacao+Caracas",
    wazeUrl: "https://waze.com/ul?q=Chacao+Caracas",
    heroImage: "/images/hero-clinic.jpg",
    heroImageAlt: "Consultorio odontológico moderno con luz natural cálida y equipo clínico limpio",
  },
  contact: {
    whatsappNumber: "584125551234",
    phoneDisplay: "0412-555-1234",
    instagram: "@auradental.demo",
    email: "citas@auradental.demo.ve",
  },
  schedule: {
    timezone: "America/Caracas",
    slotIntervalMin: 30,
    summaryLines: [
      "Lunes a viernes: 8:30 AM a 6:00 PM",
      "Sábados: 9:00 AM a 2:00 PM",
      "Domingos: cerrado",
    ],
    weeklyHours: {
      0: null,
      1: { open: "08:30", close: "18:00" },
      2: { open: "08:30", close: "18:00" },
      3: { open: "08:30", close: "18:00" },
      4: { open: "08:30", close: "18:00" },
      5: { open: "08:30", close: "18:00" },
      6: { open: "09:00", close: "14:00" },
    },
  },
  payments: {
    methods: [
      "Pago Móvil (Tasa BCV)",
      "Zelle",
      "Efectivo USD",
      "Binance Pay",
      "Cashea",
      "Cuotas propias de la clínica",
    ],
    financingOptions: {
      clinicInstallmentsLabel: "Cuotas propias de la clínica sin interés",
      casheaAccepted: true,
      casheaLabel: "Disponible con Cashea en tratamientos seleccionados",
    },
    pagoMovil: {
      bank: "Banesco (0134)",
      rif: "J-50123456-7",
      phone: "0412-555-1234",
      verificationNote:
        "Confirma tu cita por WhatsApp y verifica la tasa BCV vigente antes de transferir.",
    },
  },
  team: [
    {
      id: "dra-valeria",
      name: "Dra. Valeria Mendoza",
      role: "Odontología Estética y Rehabilitación",
      cov: "COV #18.420 (Demo)",
      experience: "9 años de práctica clínica",
      avatar: "/images/team-valeria.jpg",
      categories: ["preventiva", "estetica", "urgencias"],
    },
    {
      id: "dr-carlos",
      name: "Dr. Carlos Rivas",
      role: "Ortodoncia y Ortopedia Maxilar",
      cov: "COV #21.105 (Demo)",
      experience: "7 años de práctica clínica",
      avatar: "/images/team-carlos.jpg",
      categories: ["preventiva", "ortodoncia", "urgencias"],
    },
  ],
  services: [
    {
      id: "evaluacion-diagnostico",
      category: "preventiva",
      name: "Consulta y diagnóstico digital",
      shortDesc: "Revisión integral, plan de tratamiento por escrito y presupuesto exacto.",
      durationMin: 30,
      priceUsd: 20,
      casheaEligible: false,
    },
    {
      id: "limpieza-ultrasonica",
      category: "preventiva",
      name: "Limpieza ultrasónica y pulido",
      shortDesc: "Eliminación de sarro sin sensibilidad, profilaxis y aplicación de flúor.",
      durationMin: 45,
      priceUsd: 35,
      popular: true,
      casheaEligible: false,
    },
    {
      id: "resina-estetica",
      category: "estetica",
      name: "Restauración con resina estética",
      shortDesc: "Reparación de caries o fracturas con resina de alta mimicidad.",
      durationMin: 45,
      priceUsd: 40,
      isStartingPrice: true,
      casheaEligible: true,
    },
    {
      id: "blanqueamiento-led",
      category: "estetica",
      name: "Blanqueamiento dental LED",
      shortDesc: "Aclara varios tonos en una sesión con gel desensibilizante incluido.",
      durationMin: 60,
      priceUsd: 120,
      clinicInstallments: { enabled: true, initialPercent: 50, count: 2 },
      casheaEligible: true,
    },
    {
      id: "ortodoncia-inicial",
      category: "ortodoncia",
      name: "Instalación de ortodoncia (inicial)",
      shortDesc: "Brackets metálicos o cerámicos con estudio de caso. Controles mensuales aparte.",
      durationMin: 60,
      priceUsd: 80,
      isStartingPrice: true,
      clinicInstallments: { enabled: true, initialPercent: 50, count: 3 },
      casheaEligible: true,
    },
    {
      id: "urgencia-dolor",
      category: "urgencias",
      name: "Atención de urgencia y alivio de dolor",
      shortDesc: "Evaluación prioritaria el mismo día por dolor agudo, inflamación o fractura.",
      durationMin: 30,
      priceUsd: 30,
      casheaEligible: false,
    },
  ],
  faqs: [
    {
      id: "primera-consulta",
      question: "¿Qué incluye la primera consulta de diagnóstico?",
      answer:
        "Incluye evaluación clínica completa, revisión de encías y plan de tratamiento por escrito con presupuesto transparente en USD y bolívares a tasa BCV del día.",
    },
    {
      id: "metodos-pago",
      question: "¿Cómo funciona el pago en bolívares, cuotas propias o Cashea?",
      answer:
        "Aceptamos Pago Móvil a tasa oficial BCV del día, Zelle, efectivo USD y Binance Pay. En tratamientos de estética y ortodoncia puedes elegir entre cuotas propias de la clínica sin interés o financiamiento con Cashea.",
    },
    {
      id: "urgencias",
      question: "¿Atienden urgencias por dolor el mismo día?",
      answer:
        "Reservamos bloques diarios para dolor agudo, inflamación o fracturas. Usa el botón de urgencia o el asistente web para enviar un aviso prioritario por WhatsApp.",
    },
    {
      id: "reprogramacion",
      question: "¿Puedo reprogramar mi cita si surge un imprevisto?",
      answer:
        "Sí. Solo avísanos por WhatsApp con al menos 4 horas de anticipación para liberar el bloque y asignarte un nuevo horario.",
    },
  ],
};
