"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { Calendar, Clock, CreditCard, PhoneCall, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site.config";
import { getClinicOpenStatus, type NextAvailableSlot } from "@/lib/availability";
import { getBookingProvider } from "@/lib/booking";
import { BCV_UNAVAILABLE_LABEL, type BcvRateResult } from "@/lib/pricing";
import { buildQuickUrgencyUrl } from "@/lib/whatsapp";

interface HeroSectionProps {
  initialOpenLabel: string;
  initialNextSlotLabel: string;
  bcv: BcvRateResult;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function HeroSection({
  initialOpenLabel,
  initialNextSlotLabel,
  bcv,
}: HeroSectionProps) {
  const [openLabel, setOpenLabel] = useState(initialOpenLabel);
  const [nextSlotLabel, setNextSlotLabel] = useState(initialNextSlotLabel);

  useEffect(() => {
    let active = true;
    const now = new Date();
    setOpenLabel(getClinicOpenStatus(siteConfig, now).label);

    const provider = getBookingProvider();
    void provider.getNextAvailableSlot(30).then((slot: NextAvailableSlot | null) => {
      if (active && slot) {
        setNextSlotLabel(slot.label);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const urgencyHref = buildQuickUrgencyUrl(siteConfig);
  const bcvStatusText =
    typeof bcv.rate === "number"
      ? `BCV hoy: Bs. ${bcv.rate.toFixed(2)}`
      : BCV_UNAVAILABLE_LABEL;

  return (
    <section
      id="inicio"
      className="flex min-h-[calc(100svh-5.25rem)] items-center py-[var(--space-lg)] md:py-[var(--space-xl)]"
    >
      <div className="aura-container">
        <div className="grid grid-cols-1 items-center gap-[var(--space-xl)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-[var(--space-2xl)]">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
            className="flex min-w-0 flex-col items-start gap-[var(--space-lg)]"
          >
            <div className="flex flex-col gap-[var(--space-md)]">
              <h1 className="hero-heading">{siteConfig.brand.heroHeadline}</h1>
              <p className="hero-lead">{siteConfig.brand.heroSubheadline}</p>
            </div>

            <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
              <a href="#agendar" className="btn-primary">
                <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Reservar valoración</span>
              </a>
              <a
                href={urgencyHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <PhoneCall
                  className="h-4 w-4 shrink-0 text-[var(--brand-accent)]"
                  aria-hidden="true"
                />
                <span>Urgencia hoy</span>
              </a>
            </div>

            <div className="w-full border-t border-[var(--border-hairline)] pt-[var(--space-md)]">
              <dl className="grid grid-cols-1 gap-[var(--space-sm)] text-[var(--text-sm)] sm:grid-cols-2">
                <div className="flex items-start gap-[var(--space-xs)]">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="sr-only">Horario y ubicación</dt>
                    <dd role="status" className="font-medium text-[var(--ink-primary)]">
                      {openLabel}
                    </dd>
                    <dd className="text-[var(--ink-secondary)]">{siteConfig.brand.zone}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-[var(--space-xs)]">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="sr-only">Credencial y pagos</dt>
                    <dd className="font-medium text-[var(--ink-primary)]">
                      {siteConfig.brand.covRegistration}
                    </dd>
                    <dd className="text-[var(--ink-secondary)]">
                      Pago Móvil BCV, Zelle, Cashea y cuotas propias
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.44, delay: 0.06, ease: EASE_OUT }}
            className="relative flex w-full flex-col gap-[var(--space-sm)]"
          >
            <figure className="stage-frame relative aspect-[4/3] w-full lg:aspect-auto lg:h-[min(68dvh,560px)]">
              <Image
                src={siteConfig.brand.heroImage}
                alt={siteConfig.brand.heroImageAlt}
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="stage-scrim pointer-events-none absolute inset-0 hidden sm:block"
              />
            </figure>

            <div className="chip-glass flex flex-col gap-[var(--space-xs)] px-[var(--space-md)] py-[var(--space-sm)] sm:absolute sm:inset-x-[var(--space-lg)] sm:bottom-[var(--space-lg)] sm:flex-row sm:items-center sm:justify-between sm:gap-[var(--space-md)]">
              <div className="flex flex-col gap-0.5">
                <span className="text-[0.8125rem] text-[var(--ink-on-dark-muted)]">
                  Próximo cupo disponible
                </span>
                <span className="tabular-nums text-[1rem] font-semibold text-[var(--ink-on-dark)]">
                  {nextSlotLabel}
                </span>
              </div>

              <div className="flex items-center gap-[var(--space-xs)] border-t border-[var(--glass-dark-divider)] pt-[var(--space-xs)] text-[0.8125rem] sm:border-t-0 sm:border-l sm:pt-0 sm:pl-[var(--space-md)]">
                <CreditCard
                  className="h-3.5 w-3.5 shrink-0 text-[var(--ink-on-dark-muted)]"
                  aria-hidden="true"
                />
                <span className="tabular-nums font-medium text-[var(--ink-on-dark)]">
                  {bcvStatusText}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
