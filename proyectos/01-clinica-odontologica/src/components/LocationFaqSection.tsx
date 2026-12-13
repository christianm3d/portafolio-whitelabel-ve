"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Clock, ExternalLink, MapPin, Navigation, Phone } from "lucide-react";
import { siteConfig } from "@/config/site.config";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function LocationFaqSection() {
  const [openFaqId, setOpenFaqId] = useState<string>(siteConfig.faqs[0]?.id ?? "");

  return (
    <section
      id="ubicacion"
      className="py-[var(--space-3xl)] md:py-[var(--space-section)]"
    >
      <div className="aura-container">
        <div className="grid grid-cols-1 gap-[var(--space-2xl)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* Left column: Location, reference landmark, parking, hours, Maps/Waze */}
          <div className="flex flex-col gap-[var(--space-lg)]">
            <div className="flex flex-col gap-[var(--space-sm)]">
              <h2 className="section-heading">Cómo llegar sin rodeos</h2>
              <p className="section-lead">
                Ubicación céntrica en {siteConfig.brand.city} con punto de referencia directo y
                estacionamiento disponible.
              </p>
            </div>

            <dl className="flex flex-col gap-[var(--space-md)] border-t border-[var(--border-hairline)] pt-[var(--space-md)] text-[0.9375rem]">
              <div className="flex items-start gap-[var(--space-sm)]">
                <MapPin
                  className="mt-1 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-semibold text-[var(--ink-primary)]">
                    {siteConfig.brand.zone}
                  </dt>
                  <dd className="mt-0.5 text-[var(--ink-secondary)]">
                    {siteConfig.brand.landmark}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-[var(--space-sm)]">
                <Clock
                  className="mt-1 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-semibold text-[var(--ink-primary)]">Horario de atención</dt>
                  <dd className="mt-0.5 flex flex-col gap-0.5 text-[var(--ink-secondary)]">
                    {siteConfig.schedule.summaryLines.map((line) => (
                      <span key={line}>{line}</span>
                    ))}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-[var(--space-sm)]">
                <Phone
                  className="mt-1 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-semibold text-[var(--ink-primary)]">
                    Recepción y WhatsApp
                  </dt>
                  <dd className="mt-0.5 tabular-nums text-[var(--ink-secondary)]">
                    {siteConfig.contact.phoneDisplay}
                  </dd>
                </div>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
              <a
                href={siteConfig.brand.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Abrir en Google Maps</span>
              </a>
              <a
                href={siteConfig.brand.wazeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Abrir en Waze</span>
              </a>
            </div>
          </div>

          {/* Right column: Hairline FAQ Accordion */}
          <div className="flex flex-col gap-[var(--space-md)]">
            <h3 className="text-[1.5rem] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
              Preguntas frecuentes
            </h3>

            <div className="border-t border-[var(--border-hairline)]">
              {siteConfig.faqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="border-b border-[var(--border-hairline)] py-[var(--space-md)]"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${faq.id}`}
                      onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                      className="flex w-full items-center justify-between gap-[var(--space-md)] py-1 text-left font-medium text-[var(--ink-primary)]"
                    >
                      <span className="text-[1rem]">{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--ink-secondary)] transition-transform duration-150 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`faq-panel-${faq.id}`}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: EASE_OUT }}
                          className="overflow-hidden"
                        >
                          <p className="mt-[var(--space-xs)] max-w-[60ch] text-[0.9375rem] leading-relaxed text-[var(--ink-secondary)]">
                            {faq.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
