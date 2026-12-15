import { Clock, ExternalLink, MapPin, Navigation, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site.config";

export function PoliciesLocationSection() {
  return (
    <section
      id="estudio"
      className="band-cream-2 py-[var(--space-3xl)] md:py-[var(--space-section)]"
    >
      <div className="atelier-container">
        <div className="grid grid-cols-1 gap-[var(--space-2xl)] lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)]">
          <div className="flex flex-col gap-[var(--space-lg)]">
            <div className="flex flex-col gap-[var(--space-sm)]">
              <h2 className="section-heading text-[var(--color-ink)]">
                <span className="mr-3 tabular-nums text-[var(--color-accent)]">05</span>
                Políticas claras y bioseguridad
              </h2>
              <p className="section-lead text-[var(--color-ink-2)]">
                Cuidamos tu tiempo y el de cada clienta con bloques puntuales e instrumental
                esterilizado en cada servicio.
              </p>
            </div>

            <dl className="divide-y divide-[var(--color-rule)] border-t border-b border-[var(--color-rule)] text-[0.9375rem]">
              <div className="flex flex-col gap-1 py-[var(--space-md)] sm:flex-row sm:items-baseline sm:justify-between">
                <dt className="font-medium text-[var(--color-ink)]">Abono de reserva</dt>
                <dd className="text-[var(--color-ink-2)]">
                  ${siteConfig.policies.depositValue} descontados del total al confirmar cupo
                </dd>
              </div>
              <div className="flex flex-col gap-1 py-[var(--space-md)] sm:flex-row sm:items-baseline sm:justify-between">
                <dt className="font-medium text-[var(--color-ink)]">Tolerancia de llegada</dt>
                <dd className="tabular-nums text-[var(--color-ink-2)]">
                  Máximo {siteConfig.policies.gracePeriodMin} minutos de retraso
                </dd>
              </div>
              <div className="flex flex-col gap-1 py-[var(--space-md)] sm:flex-row sm:items-baseline sm:justify-between">
                <dt className="font-medium text-[var(--color-ink)]">Reprogramación</dt>
                <dd className="tabular-nums text-[var(--color-ink-2)]">
                  Aviso con {siteConfig.policies.rescheduleHoursNotice} horas de anticipación
                </dd>
              </div>
              <div className="flex items-start gap-[var(--space-xs)] py-[var(--space-md)] text-[var(--color-ink-2)]">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]"
                  aria-hidden="true"
                />
                <dd>{siteConfig.policies.hygieneNote}</dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-col justify-between gap-[var(--space-lg)]">
            <div className="flex flex-col gap-[var(--space-md)]">
              <h3 className="font-editorial text-[1.75rem] font-medium leading-tight text-[var(--color-ink)]">
                Ubicación en {siteConfig.brand.city}
              </h3>

              <dl className="flex flex-col gap-[var(--space-md)] border-t border-[var(--color-rule)] pt-[var(--space-md)] text-[0.9375rem]">
                <div className="flex items-start gap-[var(--space-sm)]">
                  <MapPin
                    className="mt-1 h-4 w-4 shrink-0 text-[var(--color-accent)]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-medium text-[var(--color-ink)]">{siteConfig.brand.zone}</dt>
                    <dd className="mt-0.5 text-[var(--color-ink-2)]">
                      {siteConfig.brand.landmark}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-[var(--space-sm)]">
                  <Clock
                    className="mt-1 h-4 w-4 shrink-0 text-[var(--color-accent)]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-medium text-[var(--color-ink)]">Horario del estudio</dt>
                    <dd className="mt-0.5 text-[var(--color-ink-2)]">
                      {siteConfig.schedule.hoursLabel}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-[var(--space-sm)] pt-2">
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

            <p className="border-t border-[var(--color-rule)] pt-[var(--space-md)] text-[0.8125rem] text-[var(--color-muted)]">
              {siteConfig.demoDisclaimer}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
