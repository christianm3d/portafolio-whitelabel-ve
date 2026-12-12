"use client";

import { useState } from "react";
import { Code2, MessageCircle, Palette } from "lucide-react";
import { siteConfig, type DemoProjectSpec } from "@/config/site.config";

export function WhiteLabelDemoSection() {
  const [selectedId, setSelectedId] = useState<DemoProjectSpec["id"]>("clinica");
  const active =
    siteConfig.projects.find((p) => p.id === selectedId) ?? siteConfig.projects[0]!;

  return (
    <section
      id="arquitectura"
      className="band-paper-2 py-[var(--space-3xl)] md:py-[var(--space-section)]"
    >
      <div className="hub-container flex flex-col gap-[var(--space-xl)]">
        <div className="flex flex-col gap-[var(--space-lg)] lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-[50ch] flex-col gap-[var(--space-sm)]">
            <h2 className="section-heading">Una arquitectura White-Label adaptable en días</h2>
            <p className="section-lead">
              Cada proyecto separa negocio, paleta y plantillas de WhatsApp en un único archivo de
              configuración. Selecciona un rubro para ver cómo cambia al instante.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Simulador de rebranding por rubro"
            className="flex flex-wrap items-center gap-[var(--space-xs)]"
          >
            {siteConfig.projects.map((p) => {
              const isCurrent = p.id === active.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => setSelectedId(p.id)}
                  className={`tab-pill ${isCurrent ? "tab-pill--active" : ""}`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-[var(--space-lg)] lg:grid-cols-3">
          <div className="surface-panel flex flex-col gap-[var(--space-md)] p-[var(--space-lg)]">
            <div className="flex items-center gap-[var(--space-xs)] font-medium text-[var(--color-ink)]">
              <Palette className="h-4 w-4 text-[var(--color-accent-text)]" aria-hidden="true" />
              <span>1. Tokens CSS por cliente</span>
            </div>
            <p className="text-[0.9375rem] leading-relaxed text-[var(--color-ink-2)]">
              Cambiar la identidad visual completa del negocio requiere editar únicamente las
              variables de color y tipografía en globals.css.
            </p>
            <div className="mt-auto flex items-center gap-[var(--space-sm)] border-t border-[var(--color-rule)] pt-[var(--space-md)]">
              <span
                aria-hidden="true"
                className="h-7 w-7 shrink-0 rounded-full border border-[var(--color-rule-strong)]"
                style={{ backgroundColor: active.accentHex }}
              />
              <span className="tabular-nums text-[0.875rem] font-medium text-[var(--color-ink)]">
                Color de marca: {active.accentHex}
              </span>
            </div>
          </div>

          <div className="surface-panel flex flex-col gap-[var(--space-md)] p-[var(--space-lg)]">
            <div className="flex items-center gap-[var(--space-xs)] font-medium text-[var(--color-ink)]">
              <Code2 className="h-4 w-4 text-[var(--color-accent-text)]" aria-hidden="true" />
              <span>2. Configuración centralizada</span>
            </div>
            <pre className="overflow-x-auto rounded-[var(--radius-inner)] bg-[var(--color-well)] p-[var(--space-md)] text-[0.8125rem] leading-relaxed text-[var(--color-ink-2)]">
              <code>{active.sampleConfigSnippet}</code>
            </pre>
            <p className="mt-auto text-[0.8125rem] text-[var(--color-muted)]">
              Cero datos de negocio hardcodeados dentro de componentes JSX.
            </p>
          </div>

          <div className="surface-panel flex flex-col gap-[var(--space-md)] p-[var(--space-lg)]">
            <div className="flex items-center gap-[var(--space-xs)] font-medium text-[var(--color-ink)]">
              <MessageCircle className="h-4 w-4 text-[var(--color-accent-text)]" aria-hidden="true" />
              <span>3. Puente limpio a WhatsApp</span>
            </div>
            <p className="rounded-[var(--radius-inner)] bg-[var(--color-well)] p-[var(--space-md)] text-[0.875rem] leading-relaxed text-[var(--color-ink)]">
              {active.sampleWhatsAppPreview}
            </p>
            <p className="mt-auto text-[0.8125rem] text-[var(--color-muted)]">
              El dueño del negocio recibe datos estructurados y trazabilidad de ventas desde la web.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
