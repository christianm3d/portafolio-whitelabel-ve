"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { CreditCard, ListFilter, MapPin, PackageSearch, Truck } from "lucide-react";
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
      className="flex min-h-[calc(100svh-4.25rem)] items-center py-[var(--space-lg)] md:py-[var(--space-xl)]"
    >
      <div className="butcher-container">
        <div className="grid grid-cols-1 items-center gap-[var(--space-xl)] lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:gap-[var(--space-2xl)]">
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
              <a href="#precios" className="btn-primary">
                <ListFilter className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Ver lista de precios</span>
              </a>
              <Link href="/pedido/CAR-1001" className="btn-secondary">
                <PackageSearch
                  className="h-4 w-4 shrink-0 text-[var(--color-accent)]"
                  aria-hidden="true"
                />
                <span>Seguir pedido demo</span>
              </Link>
            </div>

            <div className="w-full border-t border-[var(--color-rule)] pt-[var(--space-md)]">
              <dl className="grid grid-cols-1 gap-[var(--space-sm)] text-[var(--text-sm)] sm:grid-cols-2">
                <div className="flex items-start gap-[var(--space-xs)]">
                  <Truck
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="sr-only">Delivery y retiro</dt>
                    <dd className="font-medium text-[var(--color-ink)]">
                      Retiro en tienda o delivery ({siteConfig.delivery.etaMinutes})
                    </dd>
                    <dd className="text-[var(--color-ink-2)]">{siteConfig.brand.zone}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-[var(--space-xs)]">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="sr-only">Pagos y modalidad</dt>
                    <dd className="font-medium text-[var(--color-ink)]">
                      Pide por gramos (250g a 2kg) o por monto ($)
                    </dd>
                    <dd className="text-[var(--color-ink-2)]">
                      Pago Móvil BCV, Zelle, efectivo y punto
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.44, delay: 0.05, ease: EASE_OUT }}
            className="relative flex w-full flex-col gap-[var(--space-sm)]"
          >
            <figure className="stage-frame relative aspect-[4/3] w-full lg:aspect-auto lg:h-[min(66dvh,540px)]">
              <Image
                src={siteConfig.brand.heroImage}
                alt={siteConfig.brand.heroImageAlt}
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="stage-scrim pointer-events-none absolute inset-0 hidden sm:block"
              />
            </figure>

            <div className="chip-glass flex flex-col gap-[var(--space-xs)] px-[var(--space-md)] py-[var(--space-sm)] sm:absolute sm:inset-x-[var(--space-lg)] sm:bottom-[var(--space-lg)] sm:flex-row sm:items-center sm:justify-between sm:gap-[var(--space-md)]">
              <p className="text-[0.9375rem] font-medium text-[var(--color-dark-ink)]">
                {siteConfig.brand.priceListLabel} · Cortes picados al momento
              </p>

              <div className="flex items-center gap-[var(--space-xs)] border-t border-[var(--glass-dark-divider)] pt-[var(--space-xs)] text-[0.8125rem] sm:border-t-0 sm:border-l sm:pt-0 sm:pl-[var(--space-md)]">
                <CreditCard
                  className="h-3.5 w-3.5 shrink-0 text-[var(--color-dark-muted)]"
                  aria-hidden="true"
                />
                <span className="tabular-nums font-medium text-[var(--color-dark-ink)]">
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
