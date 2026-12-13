"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Drawer } from "vaul";
import { Calendar, Check, ChevronRight, Clock, CreditCard, Info, X } from "lucide-react";
import { SpotlightSurface } from "@/components/motion/SpotlightSurface";
import {
  siteConfig,
  type DentalService,
  type ServiceCategory,
} from "@/config/site.config";
import {
  BCV_UNAVAILABLE_LABEL,
  calculateClinicInstallments,
  convertUsdToVes,
  formatUsd,
  formatVes,
  type BcvRateResult,
} from "@/lib/pricing";

const CATEGORY_LABELS: Record<"all" | ServiceCategory, string> = {
  all: "Todos",
  preventiva: "Preventiva",
  estetica: "Estética",
  ortodoncia: "Ortodoncia",
  urgencias: "Urgencias",
};

const SPRING_PILL = { type: "spring" as const, duration: 0.34, bounce: 0.14 };
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

interface ServicesCatalogProps {
  bcv: BcvRateResult;
  selectedServiceId: string;
  onSelectService: (serviceId: string) => void;
  onDrawerOpenChange?: (open: boolean) => void;
}

export function ServicesCatalog({
  bcv,
  selectedServiceId,
  onSelectService,
  onDrawerOpenChange,
}: ServicesCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<"all" | ServiceCategory>("all");
  const [currency, setCurrency] = useState<"USD" | "VES">("USD");
  const [detailService, setDetailService] = useState<DentalService | null>(null);

  const hasValidBcv = typeof bcv.rate === "number" && bcv.rate > 0;
  const effectiveCurrency = currency === "VES" && hasValidBcv ? "VES" : "USD";

  const filteredServices =
    activeCategory === "all"
      ? siteConfig.services
      : siteConfig.services.filter((service) => service.category === activeCategory);

  const handleOpenDetail = (service: DentalService | null) => {
    setDetailService(service);
    onDrawerOpenChange?.(service !== null);
  };

  const handleBookClick = (service: DentalService) => {
    handleOpenDetail(null);
    onSelectService(service.id);
    const target = document.getElementById("agendar");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const detailVes = detailService ? convertUsdToVes(detailService.priceUsd, bcv.rate) : null;
  const detailInstallments = detailService ? calculateClinicInstallments(detailService) : null;

  return (
    <section
      id="servicios"
      className="band-subtle py-[var(--space-3xl)] md:py-[var(--space-section)]"
    >
      <div className="aura-container">
        <div className="flex flex-col gap-[var(--space-lg)] lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-[44ch] flex-col gap-[var(--space-sm)]">
            <h2 className="section-heading">Tarifas claras desde la primera consulta</h2>
            <p className="section-lead">
              Cada tratamiento muestra su duración real, formas de pago y detalle clínico sin letras
              pequeñas.
            </p>
          </div>

          {/* Currency Switcher USD / Bs. BCV with Motion layoutId */}
          <div className="flex flex-col items-start gap-[var(--space-xs)] lg:items-end">
            <div
              role="group"
              aria-label="Moneda de visualización"
              className="segmented-track inline-flex items-center gap-1 p-1"
            >
              {(["USD", "VES"] as const).map((code) => {
                const isActive = effectiveCurrency === code;
                const disabled = code === "VES" && !hasValidBcv;
                return (
                  <button
                    key={code}
                    type="button"
                    disabled={disabled}
                    onClick={() => setCurrency(code)}
                    aria-pressed={isActive}
                    className={`segmented-btn ${isActive ? "segmented-btn--active" : ""}`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="clinic-currency-pill"
                        transition={SPRING_PILL}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-[var(--brand-primary)]"
                      />
                    )}
                    <span className="relative z-10">{code === "USD" ? "USD ($)" : "Bs. BCV"}</span>
                  </button>
                );
              })}
            </div>
            <p className="tabular-nums text-[0.8125rem] text-[var(--ink-secondary)]">
              {hasValidBcv
                ? `Tasa oficial BCV del día: Bs. ${bcv.rate!.toFixed(2)}`
                : BCV_UNAVAILABLE_LABEL}
            </p>
          </div>
        </div>

        {/* Category Filter Pills with Motion layoutId */}
        <div
          role="tablist"
          aria-label="Categorías de servicios odontológicos"
          className="mt-[var(--space-xl)] flex flex-wrap items-center gap-[var(--space-xs)]"
        >
          {(Object.keys(CATEGORY_LABELS) as Array<"all" | ServiceCategory>).map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`filter-pill ${isActive ? "filter-pill--active" : ""}`}
              >
                {isActive && (
                  <motion.span
                    layoutId="clinic-category-pill"
                    transition={SPRING_PILL}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-[var(--ink-primary)]"
                  />
                )}
                <span className="relative z-10">{CATEGORY_LABELS[category]}</span>
              </button>
            );
          })}
        </div>

        {/* Pixel-Aligned 6-Band Services Grid */}
        <motion.div
          layout
          className="mt-[var(--space-xl)] grid grid-cols-1 gap-[var(--space-lg)] md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredServices.map((service) => {
              const vesAmount = convertUsdToVes(service.priceUsd, bcv.rate);
              const installments = calculateClinicInstallments(service);
              const isSelected = selectedServiceId === service.id;

              const primaryPriceLabel =
                effectiveCurrency === "VES" && vesAmount !== null
                  ? `${service.isStartingPrice ? "Desde " : ""}${formatVes(vesAmount)}`
                  : formatUsd(service.priceUsd, { isStartingPrice: service.isStartingPrice });

              const secondaryPriceLabel =
                effectiveCurrency === "VES"
                  ? `Ref. ${formatUsd(service.priceUsd, { isStartingPrice: service.isStartingPrice })}`
                  : vesAmount !== null
                    ? `Aprox. ${formatVes(vesAmount)} BCV`
                    : BCV_UNAVAILABLE_LABEL;

              // Uniform 1-line payment/financing summary on every card for identical vertical rhythm
              const paymentLine = installments
                ? `Cuotas propias (${formatUsd(installments.initialUsd)} + ${installments.installmentCount}x ${formatUsd(installments.perInstallmentUsd)})`
                : service.casheaEligible
                  ? "Aplica financiamiento con Cashea"
                  : "Pago directo en USD o Bs. BCV";

              return (
                <motion.article
                  key={service.id}
                  layout
                  initial={{ opacity: 0, y: 10, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.985 }}
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                  className="h-full"
                >
                  <SpotlightSurface
                    accentHex="#0D7A6F"
                    className={`surface-card card-interactive h-full p-[var(--space-lg)] ${
                      isSelected ? "surface-card--selected" : ""
                    }`}
                  >
                    {/* Upper Block: 4 fixed bands */}
                    <div className="flex flex-col gap-[var(--space-sm)]">
                      {/* Band 1: Fixed 1-line metadata row (zero title crowding) */}
                      <div className="flex min-h-6 items-center justify-between gap-2 text-[0.8125rem] text-[var(--ink-secondary)]">
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Clock
                            className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]"
                            aria-hidden="true"
                          />
                          <span>{service.durationMin} min</span>
                          <span aria-hidden="true">·</span>
                          <span>{CATEGORY_LABELS[service.category]}</span>
                        </span>

                        {service.popular && (
                          <span className="shrink-0 rounded-full bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[0.75rem] font-semibold text-[var(--brand-primary)]">
                            Más solicitado
                          </span>
                        )}
                      </div>

                      {/* Band 2: Strict 1-line title */}
                      <h3 className="card-title truncate">{service.name}</h3>

                      {/* Band 3: Strict 2-line description */}
                      <p className="line-clamp-2 min-h-[2.85rem] text-[0.9375rem] leading-relaxed text-[var(--ink-secondary)]">
                        {service.shortDesc}
                      </p>

                      {/* Band 4: Clean service info trigger */}
                      <button
                        type="button"
                        onClick={() => handleOpenDetail(service)}
                        className="inline-flex w-fit items-center gap-1 text-[0.8125rem] font-semibold text-[var(--brand-primary)] hover:underline"
                      >
                        <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Ver qué incluye</span>
                        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </button>
                    </div>

                    {/* Lower Block: Aligned Divider + Price + 1-line Payment Slot + CTA */}
                    <div className="flex flex-col gap-[var(--space-md)] border-t border-[var(--border-hairline)] pt-[var(--space-md)]">
                      <div>
                        <p className="tabular-nums text-[1.5rem] font-semibold leading-tight tracking-[-0.02em] text-[var(--ink-primary)]">
                          {primaryPriceLabel}
                        </p>
                        <p className="mt-0.5 tabular-nums text-[0.8125rem] text-[var(--ink-secondary)]">
                          {secondaryPriceLabel}
                        </p>
                      </div>

                      <p className="flex items-center gap-1.5 truncate text-[0.8125rem] text-[var(--ink-secondary)]">
                        <CreditCard
                          className={`h-3.5 w-3.5 shrink-0 ${
                            service.casheaEligible && !installments
                              ? "text-[var(--brand-accent)]"
                              : "text-[var(--brand-primary)]"
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate tabular-nums">{paymentLine}</span>
                      </p>

                      <button
                        type="button"
                        onClick={() => handleBookClick(service)}
                        className={isSelected ? "btn-primary w-full" : "btn-secondary w-full"}
                      >
                        <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>
                          {isSelected ? "Seleccionado para agendar" : "Agendar este servicio"}
                        </span>
                      </button>
                    </div>
                  </SpotlightSurface>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Vaul Drawer: Full Clinical Service Breakdown */}
      <Drawer.Root
        open={detailService !== null}
        onOpenChange={(open) => {
          if (!open) handleOpenDetail(null);
        }}
      >
        <Drawer.Portal>
          <Drawer.Overlay className="drawer-overlay fixed inset-0 z-50" />
          <Drawer.Content className="drawer-sheet fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88svh] max-w-2xl flex-col outline-none">
            <div className="mx-auto mt-3 mb-2 h-1.5 w-12 shrink-0 rounded-full bg-[var(--border-strong)]" />
            {detailService && (
              <div className="flex flex-col gap-[var(--space-lg)] overflow-y-auto px-[var(--space-lg)] pb-[var(--space-xl)] pt-[var(--space-xs)]">
                <div className="flex items-start justify-between gap-[var(--space-md)]">
                  <div>
                    <p className="tabular-nums text-[0.8125rem] font-medium text-[var(--brand-primary)]">
                      {CATEGORY_LABELS[detailService.category]} · {detailService.durationMin} min
                    </p>
                    <Drawer.Title className="mt-1 text-[1.5rem] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
                      {detailService.name}
                    </Drawer.Title>
                    <Drawer.Description className="mt-1 text-[0.9375rem] text-[var(--ink-secondary)]">
                      {detailService.shortDesc}
                    </Drawer.Description>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenDetail(null)}
                    aria-label="Cerrar detalle del tratamiento"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex flex-col gap-[var(--space-sm)] border-t border-[var(--border-hairline)] pt-[var(--space-md)]">
                  <p className="text-[0.875rem] font-semibold text-[var(--ink-primary)]">
                    ¿Qué incluye esta cita?
                  </p>
                  <ul className="flex flex-col gap-2.5 text-[0.9375rem] text-[var(--ink-secondary)]">
                    {detailService.includes.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check
                          className="mt-1 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col gap-1.5 rounded-[var(--radius-inner)] bg-[var(--surface-subtle)] p-[var(--space-md)] text-[0.875rem]">
                  <p className="font-semibold text-[var(--ink-primary)]">Antes de venir</p>
                  <p className="text-[var(--ink-secondary)]">{detailService.preparationNote}</p>
                </div>

                <div className="flex flex-col gap-[var(--space-sm)] border-t border-[var(--border-hairline)] pt-[var(--space-md)] sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="tabular-nums text-[1.375rem] font-semibold text-[var(--ink-primary)]">
                      {formatUsd(detailService.priceUsd, {
                        isStartingPrice: detailService.isStartingPrice,
                      })}
                    </p>
                    <p className="tabular-nums text-[0.8125rem] text-[var(--ink-secondary)]">
                      {detailVes !== null
                        ? `Aprox. ${formatVes(detailVes)} BCV`
                        : BCV_UNAVAILABLE_LABEL}
                      {detailInstallments
                        ? ` · Cuotas propias (${detailInstallments.installmentCount}x)`
                        : detailService.casheaEligible
                          ? " · Acepta Cashea"
                          : ""}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBookClick(detailService)}
                    className="btn-primary"
                  >
                    <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Agendar este servicio</span>
                  </button>
                </div>
              </div>
            )}
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </section>
  );
}
