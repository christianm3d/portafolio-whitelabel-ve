"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { Calculator, CreditCard, Palette } from "lucide-react";
import { siteConfig } from "@/config/site.config";
import { BCV_UNAVAILABLE_LABEL, type BcvRateResult } from "@/lib/pricing";

interface HeroSectionProps {
  bcv: BcvRateResult;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function HeroSection({ bcv }: HeroSectionProps) {
  const bcvStatusText =
    typeof bcv.rate === "number"
      ? `BCV hoy: Bs. ${bcv.rate.toFixed(2)}`
      : BCV_UNAVAILABLE_LABEL;

  return (
    <section
      id="inicio"
      className="flex min-h-[calc(100svh-5rem)] items-center py-[var(--space-lg)] md:py-[var(--space-xl)]"
    >
      <div className="atelier-container">
        <div className="grid grid-cols-1 items-center gap-[var(--space-xl)] lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:gap-[var(--space-2xl)]">
          {/* Editorial Serif Typography Column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
            className="flex min-w-0 flex-col items-start gap-[var(--space-lg)]"
          >
            <div className="flex flex-col gap-[var(--space-md)]">
              <h1 className="hero-heading">
                Manicure limpia,{" "}
                <span className="text-[var(--color-champagne)]">precisa</span> y a tu medida
              </h1>
              <p className="hero-lead">{siteConfig.brand.heroSubheadline}</p>
            </div>

            <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
              <a href="#catalogo" className="btn-champagne">
                <Palette className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Explorar diseños</span>
              </a>
              <a href="#cotizar" className="btn-outline-dark">
                <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Cotizar cita</span>
              </a>
            </div>

            <p className="w-full border-t border-[var(--color-dark-rule)] pt-[var(--space-md)] text-[0.875rem] text-[var(--color-taupe-muted)]">
              {siteConfig.brand.zone} · {siteConfig.schedule.hoursLabel} · Abono{" "}
              <span className="tabular-nums font-medium text-[var(--color-cream-ink)]">
                ${siteConfig.policies.depositValue}
              </span>
            </p>
          </motion.div>

          {/* Boutique Portrait Stage + Floating Cream Appointment Card (N99° / THE NAIL BAR inspiration) */}
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.44, delay: 0.06, ease: EASE_OUT }}
            className="relative flex w-full flex-col gap-[var(--space-sm)]"
          >
            <figure className="stage-frame relative aspect-[4/5] w-full lg:aspect-[5/5.6] lg:max-h-[600px]">
              <Image
                src={siteConfig.brand.heroImage}
                alt={siteConfig.brand.heroImageAlt}
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="stage-scrim pointer-events-none absolute inset-0 hidden sm:block"
              />
            </figure>

            <div className="n99-float-card flex flex-col gap-2 p-[var(--space-md)] sm:absolute sm:bottom-[var(--space-lg)] sm:left-[var(--space-lg)] sm:right-[var(--space-lg)] sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[0.75rem] font-medium text-[var(--color-muted)]">
                  {siteConfig.brand.name} · {siteConfig.brand.city}
                </p>
                <p className="text-[0.9375rem] font-semibold text-[var(--color-ink)]">
                  {siteConfig.schedule.nextAvailabilityNote}
                </p>
              </div>

              <div className="flex items-center gap-[var(--space-xs)] border-t border-[var(--color-rule)] pt-2 text-[0.8125rem] sm:border-t-0 sm:border-l sm:pt-0 sm:pl-[var(--space-md)]">
                <CreditCard
                  className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]"
                  aria-hidden="true"
                />
                <span className="tabular-nums font-semibold text-[var(--color-ink)]">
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
