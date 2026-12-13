"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Code2, MessageCircle, Palette } from "lucide-react";
import { FrostedPrismBackdrop } from "@/components/motion/FrostedPrismBackdrop";
import type { HubTheme } from "@/components/motion/FrostedPrismCanvas";
import { SpotlightSurface } from "@/components/motion/SpotlightSurface";
import { siteConfig, type DemoProjectSpec } from "@/config/site.config";

interface WhiteLabelDemoSectionProps {
  theme: HubTheme;
}

const SPRING_TAB = { type: "spring" as const, duration: 0.34, bounce: 0.14 };
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function WhiteLabelDemoSection({ theme }: WhiteLabelDemoSectionProps) {
  const [selectedId, setSelectedId] = useState<DemoProjectSpec["id"]>("clinica");
  const active =
    siteConfig.projects.find((p) => p.id === selectedId) ?? siteConfig.projects[0]!;

  return (
    <section
      id="arquitectura"
      className="band-paper-2 relative overflow-clip py-[var(--space-3xl)] md:py-[var(--space-section)]"
    >
      {/* Acto 3: Eco sutil del vidrio esmerilado (se pausa automáticamente fuera del viewport) */}
      <FrostedPrismBackdrop theme={theme} variant="echo" />

      <div className="hub-container relative z-10 flex flex-col gap-[var(--space-xl)]">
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
                  {isCurrent && (
                    <motion.span
                      layoutId="whitelabel-niche-pill"
                      transition={SPRING_TAB}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[var(--color-accent)]"
                    />
                  )}
                  <span className="relative z-10">{p.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-[var(--space-lg)] lg:grid-cols-3">
          <SpotlightSurface
            enabled
            accentHex={active.accentHex}
            className="surface-panel flex flex-col gap-[var(--space-md)] p-[var(--space-lg)]"
          >
            <div className="flex items-center gap-[var(--space-xs)] font-medium text-[var(--color-ink)]">
              <Palette className="h-4 w-4 text-[var(--color-accent-text)]" aria-hidden="true" />
              <span>1. Tokens CSS por cliente</span>
            </div>
            <p className="text-[0.9375rem] leading-relaxed text-[var(--color-ink-2)]">
              Cambiar la identidad visual completa del negocio requiere editar únicamente las
              variables de color y tipografía en globals.css.
            </p>
            <div className="mt-auto flex items-center gap-[var(--space-sm)] border-t border-[var(--color-rule)] pt-[var(--space-md)]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className="flex items-center gap-[var(--space-sm)]"
                >
                  <span
                    aria-hidden="true"
                    className="h-7 w-7 shrink-0 rounded-full border border-[var(--color-rule-strong)]"
                    style={{ backgroundColor: active.accentHex }}
                  />
                  <span className="tabular-nums text-[0.875rem] font-medium text-[var(--color-ink)]">
                    Color de marca: {active.accentHex}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>
          </SpotlightSurface>

          <SpotlightSurface
            enabled
            accentHex={active.accentHex}
            className="surface-panel flex flex-col gap-[var(--space-md)] p-[var(--space-lg)]"
          >
            <div className="flex items-center gap-[var(--space-xs)] font-medium text-[var(--color-ink)]">
              <Code2 className="h-4 w-4 text-[var(--color-accent-text)]" aria-hidden="true" />
              <span>2. Configuración centralizada</span>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.pre
                key={active.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_OUT }}
                className="overflow-hidden whitespace-pre-wrap break-words rounded-[var(--radius-inner)] bg-[var(--color-well)] p-[var(--space-md)] text-[0.8125rem] leading-relaxed text-[var(--color-ink-2)]"
              >
                <code>{active.sampleConfigSnippet}</code>
              </motion.pre>
            </AnimatePresence>
            <p className="mt-auto text-[0.8125rem] text-[var(--color-muted)]">
              Cero datos de negocio hardcodeados dentro de componentes JSX.
            </p>
          </SpotlightSurface>

          <SpotlightSurface
            enabled
            accentHex={active.accentHex}
            className="surface-panel flex flex-col gap-[var(--space-md)] p-[var(--space-lg)]"
          >
            <div className="flex items-center gap-[var(--space-xs)] font-medium text-[var(--color-ink)]">
              <MessageCircle className="h-4 w-4 text-[var(--color-accent-text)]" aria-hidden="true" />
              <span>3. Puente limpio a WhatsApp</span>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={active.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_OUT }}
                className="rounded-[var(--radius-inner)] bg-[var(--color-well)] p-[var(--space-md)] text-[0.875rem] leading-relaxed text-[var(--color-ink)]"
              >
                {active.sampleWhatsAppPreview}
              </motion.p>
            </AnimatePresence>
            <p className="mt-auto text-[0.8125rem] text-[var(--color-muted)]">
              El dueño del negocio recibe datos estructurados y trazabilidad de ventas desde la web.
            </p>
          </SpotlightSurface>
        </div>
      </div>
    </section>
  );
}
