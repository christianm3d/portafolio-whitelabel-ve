"use client";

import { useState } from "react";
import { Calendar, Clock, CreditCard, Sparkles } from "lucide-react";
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

interface ServicesCatalogProps {
  bcv: BcvRateResult;
  selectedServiceId: string;
  onSelectService: (serviceId: string) => void;
}

export function ServicesCatalog({
  bcv,
  selectedServiceId,
  onSelectService,
}: ServicesCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<"all" | ServiceCategory>("all");
  const [currency, setCurrency] = useState<"USD" | "VES">("USD");

  const hasValidBcv = typeof bcv.rate === "number" && bcv.rate > 0;
  const effectiveCurrency = currency === "VES" && hasValidBcv ? "VES" : "USD";

  const filteredServices =
    activeCategory === "all"
      ? siteConfig.services
      : siteConfig.services.filter((service) => service.category === activeCategory);

  const handleBookClick = (service: DentalService) => {
    onSelectService(service.id);
    const target = document.getElementById("agendar");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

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
              Cada tratamiento muestra su duración real, formas de pago y opciones de financiamiento
              sin letras pequeñas.
            </p>
          </div>

          {/* Currency Switcher USD / Bs. BCV */}
          <div className="flex flex-col items-start gap-[var(--space-xs)] lg:items-end">
            <div
              role="group"
              aria-label="Moneda de visualización"
              className="segmented-track inline-flex items-center gap-1 p-1"
            >
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                aria-pressed={effectiveCurrency === "USD"}
                className={`segmented-btn ${effectiveCurrency === "USD" ? "segmented-btn--active" : ""}`}
              >
                USD ($)
              </button>
              <button
                type="button"
                onClick={() => setCurrency("VES")}
                disabled={!hasValidBcv}
                aria-pressed={effectiveCurrency === "VES"}
                className={`segmented-btn ${effectiveCurrency === "VES" ? "segmented-btn--active" : ""}`}
              >
                Bs. BCV
              </button>
            </div>
            <p className="tabular-nums text-[0.8125rem] text-[var(--ink-secondary)]">
              {hasValidBcv
                ? `Tasa oficial BCV del día: Bs. ${bcv.rate!.toFixed(2)}`
                : BCV_UNAVAILABLE_LABEL}
            </p>
          </div>
        </div>

        {/* Category Filter Pills */}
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
                {CATEGORY_LABELS[category]}
              </button>
            );
          })}
        </div>

        {/* Services Grid */}
        <div className="mt-[var(--space-xl)] grid grid-cols-1 gap-[var(--space-lg)] md:grid-cols-2 lg:grid-cols-3">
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

            return (
              <article
                key={service.id}
                className={`surface-card flex flex-col justify-between gap-[var(--space-lg)] p-[var(--space-lg)] ${
                  isSelected ? "surface-card--selected" : ""
                }`}
              >
                <div className="flex flex-col gap-[var(--space-sm)]">
                  <div className="flex items-start justify-between gap-[var(--space-sm)]">
                    <h3 className="card-title">{service.name}</h3>
                    {service.popular && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface-subtle)] px-2.5 py-1 text-[0.75rem] font-medium text-[var(--brand-primary)]">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        <span>Frecuente</span>
                      </span>
                    )}
                  </div>

                  <p className="text-[0.9375rem] leading-relaxed text-[var(--ink-secondary)]">
                    {service.shortDesc}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-[var(--space-md)] gap-y-1 pt-1 text-[0.875rem] text-[var(--ink-secondary)]">
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
                      <span>{service.durationMin} min</span>
                    </span>
                    <span className="text-[var(--ink-secondary)]">
                      {CATEGORY_LABELS[service.category]}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-[var(--space-md)] border-t border-[var(--border-hairline)] pt-[var(--space-md)]">
                  <div>
                    <p className="tabular-nums text-[1.5rem] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
                      {primaryPriceLabel}
                    </p>
                    <p className="tabular-nums text-[0.8125rem] text-[var(--ink-secondary)]">
                      {secondaryPriceLabel}
                    </p>
                  </div>

                  {(installments || service.casheaEligible) && (
                    <div className="flex flex-col gap-1 text-[0.8125rem] text-[var(--ink-secondary)]">
                      {installments && (
                        <p className="flex items-start gap-1.5">
                          <CreditCard
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]"
                            aria-hidden="true"
                          />
                          <span className="tabular-nums">
                            Cuotas propias: inicial {formatUsd(installments.initialUsd)} y{" "}
                            {installments.installmentCount} cuotas de{" "}
                            {formatUsd(installments.perInstallmentUsd)}
                          </span>
                        </p>
                      )}
                      {service.casheaEligible && (
                        <p className="flex items-start gap-1.5">
                          <CreditCard
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-accent)]"
                            aria-hidden="true"
                          />
                          <span>Acepta financiamiento con Cashea</span>
                        </p>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => handleBookClick(service)}
                    className={isSelected ? "btn-primary w-full" : "btn-secondary w-full"}
                  >
                    <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{isSelected ? "Seleccionado para agendar" : "Agendar este servicio"}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
