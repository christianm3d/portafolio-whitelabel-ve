"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CreditCard,
  MapPin,
  MessageCircle,
  Send,
  X,
} from "lucide-react";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
import { siteConfig } from "@/config/site.config";
import { getClinicOpenStatus } from "@/lib/availability";
import { formatPriceSummary, type BcvRateResult } from "@/lib/pricing";
import {
  buildBotServiceWhatsAppMessage,
  buildUrgencyWhatsAppMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";

type BotView = "menu" | "prices" | "urgency" | "location";

const URGENCY_SYMPTOMS = [
  "Dolor agudo en muela o diente",
  "Inflamación o absceso",
  "Diente fracturado o corona caída",
];

interface WebBotWidgetProps {
  bcv: BcvRateResult;
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  onJumpToBooking: (serviceId?: string) => void;
}

export function WebBotWidget({
  bcv,
  isOpen,
  onToggle,
  onJumpToBooking,
}: WebBotWidgetProps) {
  const [view, setView] = useState<BotView>("menu");
  const [selectedSymptom, setSelectedSymptom] = useState<string>(URGENCY_SYMPTOMS[0]!);
  const [urgencyName, setUrgencyName] = useState<string>("");

  const openStatus = getClinicOpenStatus(siteConfig, new Date());

  const urgencyHref = buildWhatsAppUrl(
    siteConfig.contact.whatsappNumber,
    buildUrgencyWhatsAppMessage({
      patientName: urgencyName.trim() || "Paciente desde el asistente web",
      symptom: selectedSymptom,
      sinceWhen: "Hoy",
    }),
  );

  const handleClose = () => {
    onToggle(false);
    setView("menu");
  };

  return (
    <div className="fixed right-[var(--space-md)] bottom-[5.25rem] z-50 md:right-[var(--space-lg)] md:bottom-[var(--space-lg)]">
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            key="clinic-bot-panel"
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            style={{ transformOrigin: "bottom right" }}
            aria-label="Asistente rápido de la clínica"
            className="bot-panel mb-[var(--space-sm)] flex w-[min(calc(100vw-2rem),23rem)] flex-col overflow-hidden"
          >
          <div className="flex items-center justify-between gap-[var(--space-sm)] border-b border-[var(--border-hairline)] px-[var(--space-md)] py-[var(--space-sm)]">
            <div className="flex items-center gap-[var(--space-xs)] min-w-0">
              {view !== "menu" && (
                <button
                  type="button"
                  onClick={() => setView("menu")}
                  aria-label="Volver al menú del asistente"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <div className="min-w-0">
                <p className="truncate text-[0.9375rem] font-semibold text-[var(--ink-primary)]">
                  Asistente {siteConfig.brand.shortName}
                </p>
                <p className="truncate text-[0.75rem] text-[var(--ink-secondary)]">
                  {openStatus.label}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Cerrar asistente"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex max-h-[24rem] flex-col gap-[var(--space-sm)] overflow-y-auto p-[var(--space-md)] text-[0.875rem]">
            {view === "menu" && (
              <>
                <p className="text-[var(--ink-secondary)]">
                  Hola. Elige una opción para resolver tu duda al instante o enviar tu resumen a
                  WhatsApp.
                </p>
                <div className="flex flex-col gap-[var(--space-xs)]">
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onJumpToBooking();
                    }}
                    className="bot-action-btn"
                  >
                    <Calendar className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                    <span>Agendar una cita ahora</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setView("urgency")}
                    className="bot-action-btn"
                  >
                    <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" aria-hidden="true" />
                    <span>Tengo dolor o urgencia dental</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setView("prices")}
                    className="bot-action-btn"
                  >
                    <CreditCard className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                    <span>Precios, BCV y formas de pago</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setView("location")}
                    className="bot-action-btn"
                  >
                    <MapPin className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                    <span>Ubicación, referencia y horarios</span>
                  </button>
                </div>
              </>
            )}

            {view === "prices" && (
              <>
                <p className="text-[var(--ink-secondary)]">
                  Toca cualquier servicio para consultar disponibilidad por WhatsApp o agendarlo:
                </p>
                <div className="flex flex-col divide-y divide-[var(--border-hairline)]">
                  {siteConfig.services.slice(0, 5).map((service) => {
                    const summary = formatPriceSummary(service.priceUsd, bcv.rate, {
                      isStartingPrice: service.isStartingPrice,
                    });
                    const waHref = buildWhatsAppUrl(
                      siteConfig.contact.whatsappNumber,
                      buildBotServiceWhatsAppMessage(service, summary),
                    );
                    return (
                      <div key={service.id} className="flex flex-col gap-1.5 py-2.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-medium text-[var(--ink-primary)]">
                            {service.name}
                          </span>
                          <span className="tabular-nums shrink-0 font-semibold text-[var(--brand-primary)]">
                            ${service.priceUsd}
                          </span>
                        </div>
                        <p className="tabular-nums text-[0.75rem] text-[var(--ink-secondary)]">
                          {summary}
                        </p>
                        <div className="flex items-center gap-3 pt-0.5 text-[0.8125rem]">
                          <button
                            type="button"
                            onClick={() => {
                              handleClose();
                              onJumpToBooking(service.id);
                            }}
                            className="font-medium text-[var(--brand-primary)] hover:underline"
                          >
                            Agendar
                          </button>
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:underline"
                          >
                            Preguntar por WhatsApp
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {view === "urgency" && (
              <>
                <p className="text-[var(--ink-secondary)]">
                  Selecciona tu síntoma para enviar un aviso prioritario de urgencia a recepción:
                </p>
                <div className="flex flex-col gap-1.5">
                  {URGENCY_SYMPTOMS.map((symptom) => {
                    const active = selectedSymptom === symptom;
                    return (
                      <button
                        key={symptom}
                        type="button"
                        onClick={() => setSelectedSymptom(symptom)}
                        aria-pressed={active}
                        className={`choice-row py-2 text-left text-[0.8125rem] ${
                          active ? "choice-row--active" : ""
                        }`}
                      >
                        {symptom}
                      </button>
                    );
                  })}
                </div>

                <label className="flex flex-col gap-1 text-[0.8125rem] font-medium text-[var(--ink-primary)]">
                  <span>Tu nombre (opcional)</span>
                  <input
                    type="text"
                    value={urgencyName}
                    onChange={(e) => setUrgencyName(e.target.value)}
                    placeholder="Ej. José Pérez"
                    className="field-input min-h-10 text-[0.875rem]"
                  />
                </label>

                <a
                  href={urgencyHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary mt-1 w-full"
                >
                  <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Enviar urgencia por WhatsApp</span>
                </a>
              </>
            )}

            {view === "location" && (
              <div className="flex flex-col gap-[var(--space-sm)]">
                <p className="font-medium text-[var(--ink-primary)]">{siteConfig.brand.zone}</p>
                <p className="text-[var(--ink-secondary)]">{siteConfig.brand.landmark}</p>
                <div className="flex flex-col gap-0.5 border-t border-[var(--border-hairline)] pt-2 text-[0.8125rem] text-[var(--ink-secondary)]">
                  {siteConfig.schedule.summaryLines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={siteConfig.brand.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary min-h-10 px-3 text-[0.8125rem]"
                  >
                    Google Maps
                  </a>
                  <a
                    href={siteConfig.brand.wazeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary min-h-10 px-3 text-[0.8125rem]"
                  >
                    Waze
                  </a>
                </div>
              </div>
            )}
          </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => onToggle(!isOpen)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Cerrar asistente rápido" : "Abrir asistente rápido"}
        className="btn-primary hidden shadow-lg md:inline-flex"
      >
        {isOpen ? (
          <X className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>{isOpen ? "Cerrar" : "Asistente y WhatsApp"}</span>
      </button>
    </div>
  );
}
