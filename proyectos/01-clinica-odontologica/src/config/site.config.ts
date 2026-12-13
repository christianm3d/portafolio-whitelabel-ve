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
  includes: string[];
  preparationNote: string;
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
      name: "Consulta y diagnóstico",
      shortDesc: "Revisión clínica completa, plan de tratamiento escrito y presupuesto exacto.",
      includes: [
        "Examen periodontal y diagnóstico pieza por pieza",
        "Odontograma clínico y fotografías intraorales de referencia",
        "Plan de tratamiento priorizado con presupuesto en USD y Bs. BCV",
      ],
      preparationNote: "Trae radiografías panorámicas recientes si dispones de ellas.",
      durationMin: 30,
      priceUsd: 20,
      casheaEligible: false,
    },
    {
      id: "limpieza-ultrasonica",
      category: "preventiva",
      name: "Limpieza ultrasónica",
      shortDesc: "Retiro de sarro sin sensibilidad, profilaxis completa y aplicación de flúor.",
      includes: [
        "Tartrectomía ultrasónica suave para eliminar cálculo supragingival",
        "Pulido dental con pasta profiláctica para remover manchas superficiales",
        "Topicación con flúor remineralizante y guía de higiene en casa",
      ],
      preparationNote: "Recomendada cada 6 meses; sin tiempo de recuperación posterior.",
      durationMin: 45,
      priceUsd: 35,
      popular: true,
      casheaEligible: false,
    },
    {
      id: "resina-estetica",
      category: "estetica",
      name: "Resina estética",
      shortDesc: "Restauración de caries o fracturas con resina natural de alta durabilidad.",
      includes: [
        "Aislamiento clínico y remoción conservadora de caries o filtración",
        "Estratificación con resina fotocurada igualada al tono de tu esmalte",
        "Ajuste oclusal preciso y pulido de alto brillo natural",
      ],
      preparationNote: "Tarifa base por superficie; el monto exacto se confirma en valoración.",
      durationMin: 45,
      priceUsd: 40,
      isStartingPrice: true,
      casheaEligible: true,
    },
    {
      id: "blanqueamiento-led",
      category: "estetica",
      name: "Blanqueamiento LED",
      shortDesc: "Aclara varios tonos en una sola sesión con gel desensibilizante incluido.",
      includes: [
        "Protección gingival completa antes de activar el agente aclarador",
        "Tres ciclos clínicos de fotoactivación LED en consultorio",
        "Aplicación de gel desensibilizante y pautas de dieta blanca (48 h)",
      ],
      preparationNote: "Requiere limpieza ultrasónica reciente para lograr un tono uniforme.",
      durationMin: 60,
      priceUsd: 120,
      clinicInstallments: { enabled: true, initialPercent: 50, count: 2 },
      casheaEligible: true,
    },
    {
      id: "ortodoncia-inicial",
      category: "ortodoncia",
      name: "Ortodoncia inicial",
      shortDesc: "Instalación de brackets con estudio del caso y controles mensuales aparte.",
      includes: [
        "Cementado inicial de brackets metálicos o cerámicos en arcada",
        "Selección de arco inicial y planificación secuencial de movimientos",
        "Kit básico de cera ortodóntica y cronograma de controles mensuales",
      ],
      preparationNote: "Evaluación previa obligatoria; controles mensuales se cotizan aparte.",
      durationMin: 60,
      priceUsd: 80,
      isStartingPrice: true,
      clinicInstallments: { enabled: true, initialPercent: 50, count: 3 },
      casheaEligible: true,
    },
    {
      id: "urgencia-dolor",
      category: "urgencias",
      name: "Urgencia y alivio",
      shortDesc: "Evaluación prioritaria el mismo día por dolor agudo, inflamación o fractura.",
      includes: [
        "Diagnóstico enfocado en la pieza afectada y control inmediato del dolor",
        "Estabilización temporal o drenaje según criterio odontológico",
        "Indicación farmacológica precisa y plan de resolución definitiva",
      ],
      preparationNote: "Atención prioritaria el mismo día previa confirmación por WhatsApp.",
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
