"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Send, X } from "lucide-react";
import { siteConfig } from "@/config/site.config";
import { buildHubWhatsAppUrl, buildLeadQuoteMessage } from "@/lib/hub";

const BUSINESS_TYPES = [
  "Clínica o consultorio médico",
  "Estudio de belleza / manicure / spa",
  "Carnicería, bodegón o alimentos",
  "Otro negocio o servicio local",
];

const NEEDS = [
  "Catálogo USD/BCV + botón a WhatsApp",
  "Agendamiento de citas y recordatorios",
  "Pedidos por peso/carrito y seguimiento",
  "Web a medida desde cero",
];

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function HubBotWidget() {
  const [open, setOpen] = useState(false);
  const [businessType, setBusinessType] = useState(BUSINESS_TYPES[0]!);
  const [need, setNeed] = useState(NEEDS[0]!);
  const [city, setCity] = useState("");

  const waHref = buildHubWhatsAppUrl(
    siteConfig.contact.whatsappNumber,
    buildLeadQuoteMessage({ businessType, need, city }),
  );

  return (
    <div
      id="cotizar"
      className="fixed right-[var(--space-md)] bottom-[var(--space-md)] z-50 md:right-[var(--space-lg)] md:bottom-[var(--space-lg)]"
    >
      <AnimatePresence>
        {open && (
          <motion.aside
            key="hub-bot-panel"
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            style={{ transformOrigin: "bottom right" }}
            aria-label="Asistente de cotización web"
            className="bot-panel mb-[var(--space-sm)] flex w-[min(calc(100vw-2rem),23rem)] flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[var(--color-rule)] px-[var(--space-md)] py-[var(--space-sm)]">
              <div>
                <p className="text-[0.9375rem] font-semibold text-[var(--color-ink)]">
                  Cotiza tu sitio web
                </p>
                <p className="text-[0.75rem] text-[var(--color-muted)]">
                  Resumen estructurado directo a WhatsApp
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar cotizador"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-[var(--space-sm)] p-[var(--space-md)] text-[0.875rem]">
              <label className="flex flex-col gap-1 font-medium text-[var(--color-ink)]">
                <span>Tipo de negocio</span>
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="field-input min-h-10 text-[0.875rem]"
                >
                  {BUSINESS_TYPES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 font-medium text-[var(--color-ink)]">
                <span>¿Qué funcionalidad priorizas?</span>
                <select
                  value={need}
                  onChange={(e) => setNeed(e.target.value)}
                  className="field-input min-h-10 text-[0.875rem]"
                >
                  {NEEDS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 font-medium text-[var(--color-ink)]">
                <span>Ciudad (opcional)</span>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Ej. Caracas, Valencia, Maracaibo…"
                  className="field-input min-h-10 text-[0.875rem]"
                />
              </label>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary mt-1 w-full"
              >
                <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Enviar cotización por WhatsApp</span>
              </a>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="btn-primary shadow-lg"
      >
        {open ? (
          <X className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>{open ? "Cerrar" : "Cotizar mi web"}</span>
      </button>
    </div>
  );
}
