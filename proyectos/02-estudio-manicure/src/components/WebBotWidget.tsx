"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import {
  ArrowLeft,
  Calculator,
  Copy,
  CreditCard,
  ImagePlus,
  MapPin,
  MessageCircle,
  Send,
  X,
} from "lucide-react";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
import { siteConfig, type NailLength } from "@/config/site.config";
import { buildInspoWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

type BotView = "menu" | "inspo" | "deposit" | "location";

interface WebBotWidgetProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  onJumpToQuote: () => void;
}

export function WebBotWidget({ isOpen, onToggle, onJumpToQuote }: WebBotWidgetProps) {
  const [view, setView] = useState<BotView>("menu");
  const [inspoTech, setInspoTech] = useState(siteConfig.baseServices[1]!.name);
  const [inspoLength, setInspoLength] = useState<NailLength>("M");
  const [inspoRemoval, setInspoRemoval] = useState("No, vengo con uñas limpias");

  const inspoHref = buildWhatsAppUrl(
    siteConfig.contact.whatsappNumber,
    buildInspoWhatsAppMessage({
      techniqueLabel: inspoTech,
      lengthLabel: siteConfig.lengthSurcharges[inspoLength].label,
      hasRemoval: inspoRemoval,
      preferredTurn: siteConfig.schedule.turns[1]?.label ?? "Tarde",
    }),
  );

  const handleClose = () => {
    onToggle(false);
    setView("menu");
  };

  const handleCopyPm = async () => {
    const pm = siteConfig.payments.pagoMovil;
    try {
      await navigator.clipboard.writeText(
        `${pm.bank}\n${pm.idDocument}\n${pm.phone}\n${pm.verificationNote}`,
      );
      toast.success("Datos de Pago Móvil copiados");
    } catch {
      toast.error("No se pudo copiar automáticamente");
    }
  };

  return (
    <div className="fixed right-[var(--space-md)] bottom-[5.25rem] z-50 md:right-[var(--space-lg)] md:bottom-[var(--space-lg)]">
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            key="manicure-bot-panel"
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            style={{ transformOrigin: "bottom right" }}
            aria-label="Asistente del estudio"
            className="bot-panel mb-[var(--space-sm)] flex w-[min(calc(100vw-2rem),23rem)] flex-col overflow-hidden"
          >
          <div className="flex items-center justify-between gap-[var(--space-sm)] border-b border-[var(--color-rule)] px-[var(--space-md)] py-[var(--space-sm)]">
            <div className="flex min-w-0 items-center gap-[var(--space-xs)]">
              {view !== "menu" && (
                <button
                  type="button"
                  onClick={() => setView("menu")}
                  aria-label="Volver al menú"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <div className="min-w-0">
                <p className="truncate text-[0.9375rem] font-medium text-[var(--color-ink)]">
                  Asistente {siteConfig.brand.shortName}
                </p>
                <p className="truncate text-[0.75rem] text-[var(--color-muted)]">
                  {siteConfig.schedule.nextAvailabilityNote}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Cerrar asistente"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex max-h-[25rem] flex-col gap-[var(--space-sm)] overflow-y-auto p-[var(--space-md)] text-[0.875rem]">
            {view === "menu" && (
              <>
                <p className="text-[var(--color-ink-2)]">
                  ¿Cómo te ayudamos hoy? Te guiamos directo al cotizador o preparamos tu mensaje a
                  WhatsApp.
                </p>
                <div className="flex flex-col gap-[var(--space-xs)]">
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onJumpToQuote();
                    }}
                    className="bot-action-btn"
                  >
                    <Calculator className="h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                    <span>Cotizar un set ahora</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setView("inspo")}
                    className="bot-action-btn"
                  >
                    <ImagePlus className="h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                    <span>Tengo foto de inspiración</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setView("deposit")}
                    className="bot-action-btn"
                  >
                    <CreditCard className="h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                    <span>Abono, Pago Móvil y reglas</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setView("location")}
                    className="bot-action-btn"
                  >
                    <MapPin className="h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                    <span>Ubicación y horarios</span>
                  </button>
                </div>
              </>
            )}

            {view === "inspo" && (
              <>
                <p className="text-[var(--color-ink-2)]">
                  Preparamos tu consulta para que solo adjuntes tu foto de Pinterest o Instagram en
                  WhatsApp:
                </p>
                <label className="flex flex-col gap-1 text-[0.8125rem] font-medium text-[var(--color-ink)]">
                  <span>Técnica deseada</span>
                  <select
                    value={inspoTech}
                    onChange={(e) => setInspoTech(e.target.value)}
                    className="field-input min-h-10 text-[0.875rem]"
                  >
                    {siteConfig.baseServices.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-[0.8125rem] font-medium text-[var(--color-ink)]">
                  <span>Largo aproximado</span>
                  <select
                    value={inspoLength}
                    onChange={(e) => setInspoLength(e.target.value as NailLength)}
                    className="field-input min-h-10 text-[0.875rem]"
                  >
                    <option value="S">Corto (S)</option>
                    <option value="M">Mediano (M)</option>
                    <option value="L">Largo (L)</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-[0.8125rem] font-medium text-[var(--color-ink)]">
                  <span>¿Traes sistema de otro salón?</span>
                  <select
                    value={inspoRemoval}
                    onChange={(e) => setInspoRemoval(e.target.value)}
                    className="field-input min-h-10 text-[0.875rem]"
                  >
                    <option value="No, vengo con uñas limpias">No, vengo con uñas limpias</option>
                    <option value="Sí, semipermanente o rubber">Sí, semipermanente o rubber</option>
                    <option value="Sí, acrílico o soft gel">Sí, acrílico o soft gel</option>
                  </select>
                </label>

                <a
                  href={inspoHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary mt-1 w-full"
                >
                  <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Enviar inspiración a WhatsApp</span>
                </a>
              </>
            )}

            {view === "deposit" && (
              <div className="flex flex-col gap-[var(--space-sm)]">
                <p className="text-[var(--color-ink-2)]">
                  Apartas tu turno con{" "}
                  <strong className="text-[var(--color-ink)]">
                    ${siteConfig.policies.depositValue}
                  </strong>{" "}
                  descontados del total. Tolerancia de {siteConfig.policies.gracePeriodMin} min.
                </p>
                <p className="tabular-nums text-[0.8125rem] text-[var(--color-ink-2)]">
                  {siteConfig.payments.pagoMovil.bank} / {siteConfig.payments.pagoMovil.idDocument} /{" "}
                  {siteConfig.payments.pagoMovil.phone}
                </p>
                <p className="text-[0.8125rem] font-medium text-[var(--color-accent)]">
                  {siteConfig.payments.pagoMovil.verificationNote}
                </p>
                <button type="button" onClick={handleCopyPm} className="btn-secondary min-h-10 w-full text-[0.8125rem]">
                  <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Copiar datos de Pago Móvil</span>
                </button>
              </div>
            )}

            {view === "location" && (
              <div className="flex flex-col gap-[var(--space-sm)]">
                <p className="font-medium text-[var(--color-ink)]">{siteConfig.brand.zone}</p>
                <p className="text-[var(--color-ink-2)]">{siteConfig.brand.landmark}</p>
                <p className="text-[0.8125rem] text-[var(--color-muted)]">
                  {siteConfig.schedule.hoursLabel}
                </p>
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
        aria-label={isOpen ? "Cerrar asistente" : "Abrir asistente y WhatsApp"}
        className="btn-champagne hidden shadow-lg md:inline-flex"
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
