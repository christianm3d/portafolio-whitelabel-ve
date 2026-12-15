"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Calculator, MapPin, Palette } from "lucide-react";
import { resolveLookbookForPalette, siteConfig } from "@/config/site.config";
import type { AtelierPaletteId } from "@/lib/palette";
import { formatUsd, type BcvRateResult } from "@/lib/pricing";

interface HeroSectionProps {
  bcv: BcvRateResult;
  palette: AtelierPaletteId;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function HeroSection({ bcv, palette }: HeroSectionProps) {
  const heroImageSrc = siteConfig.brand.heroImagesByPalette[palette] ?? siteConfig.brand.heroImage;
  const paletteLookbook = siteConfig.lookbook.map((item) =>
    resolveLookbookForPalette(item, palette),
  );
  const featured = paletteLookbook[0];
  const featuredImage = featured?.image ?? heroImageSrc;
  const featuredTitle = featured?.title ?? siteConfig.brand.name;
  const featuredCode = featured?.code ?? "SET-01";
  const featuredPrice = featured?.basePriceUsd ?? 24;

  return (
    <section
      id="inicio"
      className="hero-canvas pt-[var(--space-lg)] pb-[var(--space-2xl)] md:pt-[var(--space-xl)] md:pb-[var(--space-3xl)]"
    >
      <div className="atelier-container">
        {/* Cinematic full-bleed rounded editorial stage */}
        <div className="hero-stage-shell">
          <div className="relative min-h-[560px] w-full lg:min-h-[610px]">
            <Image
              key={heroImageSrc}
              src={heroImageSrc}
              alt={siteConfig.brand.heroImageAlt}
              fill
              priority
              sizes="(max-width: 1320px) 100vw, 1320px"
              className="object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="hero-cinematic-scrim pointer-events-none absolute inset-0"
            />
            <div
              aria-hidden="true"
              className="hero-bottom-scrim pointer-events-none absolute inset-0"
            />

            {/* Foreground editorial grid inside the stage */}
            <div className="relative z-10 grid min-h-[560px] grid-cols-1 items-end gap-[var(--space-xl)] p-[var(--space-lg)] sm:p-[var(--space-xl)] lg:min-h-[610px] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:p-[var(--space-2xl)]">
              {/* Left: Monumental editorial display headline */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
                className="flex max-w-[38rem] flex-col items-start gap-[var(--space-lg)] self-center"
              >
                <div className="flex flex-col gap-[var(--space-md)]">
                  <h1 className="hero-heading">
                    Manicure limpia,{" "}
                    <span className="text-[var(--color-champagne)]">precisa</span> y a tu medida
                  </h1>
                  <p className="hero-lead text-[var(--color-cream-ink)]/85">
                    {siteConfig.brand.heroSubheadline}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
                  <a href="#catalogo" className="btn-champagne">
                    <Palette className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Explorar acabados</span>
                  </a>
                  <a href="#cotizar" className="btn-outline-dark">
                    <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Cotizar cita</span>
                  </a>
                </div>

                <p className="flex items-start gap-2 text-[0.8125rem] leading-relaxed text-[var(--color-taupe-muted)]">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-champagne)]" aria-hidden="true" />
                  <span>
                    {siteConfig.brand.zone}, {siteConfig.brand.city} · {siteConfig.schedule.hoursLabel} ·{" "}
                    {siteConfig.payments.methods.slice(0, 3).join(", ")} y Cashea
                  </span>
                </p>
              </motion.div>

              {/* Right: Signature N99° / The Nail Bar floating cream reservation card */}
              <motion.aside
                aria-label="Disponibilidad y reserva rápida"
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.1, ease: EASE_OUT }}
                className="n99-ticket ml-auto flex w-full max-w-[400px] flex-col gap-[var(--space-md)] p-4 sm:p-5"
              >
                {/* Tinted rounded top module with circular set thumbnail */}
                <div className="n99-ticket-head flex items-center gap-3.5 p-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[var(--color-ticket)]">
                    <Image
                      src={featuredImage}
                      alt={featuredTitle}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="inline-flex rounded-full bg-[var(--color-ticket)] px-2.5 py-0.5 text-[0.6875rem] font-semibold text-[var(--color-ink-2)]">
                      Set destacado · {featuredCode}
                    </span>
                    <p className="font-editorial mt-1 truncate text-[1.25rem] font-medium leading-tight text-[var(--color-ink)]">
                      {featuredTitle}
                    </p>
                    <p className="truncate text-[0.75rem] text-[var(--color-muted)]">
                      Desde {formatUsd(featuredPrice)} · {siteConfig.brand.name}
                    </p>
                  </div>
                </div>

                {/* Split 2-col info row with hairline divider (N99° signature) */}
                <div className="grid grid-cols-2 divide-x divide-[var(--color-rule)] px-1">
                  <div className="flex flex-col gap-1.5 pr-3">
                    <span className="text-[0.75rem] font-medium text-[var(--color-muted)]">
                      Catálogo actual
                    </span>
                    <div className="flex items-center">
                      <div className="flex -space-x-2">
                        {paletteLookbook.slice(0, 3).map((item) => (
                          <span
                            key={item.id}
                            className="relative h-7 w-7 overflow-hidden rounded-full border-2 border-[var(--color-ticket)]"
                          >
                            <Image
                              src={item.image}
                              alt={item.title}
                              fill
                              sizes="28px"
                              className="object-cover"
                            />
                          </span>
                        ))}
                      </div>
                      <a
                        href="#catalogo"
                        className="ml-2 inline-flex items-center gap-0.5 text-[0.75rem] font-semibold text-[var(--color-ink)] hover:underline"
                      >
                        <span>+{siteConfig.lookbook.length}</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  <div className="flex flex-col gap-0.5 pl-3">
                    <span className="text-[0.75rem] font-medium text-[var(--color-muted)]">
                      Cupos abiertos
                    </span>
                    <p className="text-[0.875rem] font-semibold text-[var(--color-ink)]">
                      {siteConfig.schedule.nextAvailabilityNote.replace(/^Cupos esta semana:\s*/i, "")}
                    </p>
                    <p className="tabular-nums text-[0.75rem] text-[var(--color-muted)]">
                      {bcv.rate !== null
                        ? `BCV hoy: Bs. ${bcv.rate.toFixed(2)}`
                        : "BCV por confirmar"}
                    </p>
                  </div>
                </div>

                {/* Full-width dark rounded action button */}
                <a href="#cotizar" className="btn-primary w-full">
                  <span>Apartar con {formatUsd(siteConfig.policies.depositValue)}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>

                <p className="text-center text-[0.75rem] leading-snug text-[var(--color-muted)]">
                  El abono se descuenta del total al asistir. Pago Móvil BCV, Zelle o Binance.
                </p>
              </motion.aside>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
