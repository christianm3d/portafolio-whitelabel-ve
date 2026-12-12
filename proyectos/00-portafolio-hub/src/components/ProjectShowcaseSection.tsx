"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Drawer } from "vaul";
import { Check, ExternalLink, Film, Monitor, Smartphone, X } from "lucide-react";
import { SpotlightSurface } from "@/components/motion/SpotlightSurface";
import type { MotionMode } from "@/components/motion/types";
import { siteConfig, type DemoProjectSpec } from "@/config/site.config";

interface ProjectShowcaseSectionProps {
  motionMode: MotionMode;
  onDrawerOpenChange?: (open: boolean) => void;
}

const SPRING_TAB = { type: "spring" as const, duration: 0.34, bounce: 0.14 };
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function ProjectShowcaseSection({
  motionMode,
  onDrawerOpenChange,
}: ProjectShowcaseSectionProps) {
  const [activeTabByProject, setActiveTabByProject] = useState<Record<string, string>>({
    clinica: "hero",
    manicure: "hero",
    carniceria: "hero",
  });
  const [videoProject, setVideoProject] = useState<DemoProjectSpec | null>(null);

  const handleVideoChange = (next: DemoProjectSpec | null) => {
    setVideoProject(next);
    onDrawerOpenChange?.(next !== null);
  };

  return (
    <section id="proyectos" className="py-[var(--space-3xl)] md:py-[var(--space-section)]">
      <div className="hub-container flex flex-col gap-[var(--space-3xl)]">
        <div className="flex max-w-[52ch] flex-col gap-[var(--space-sm)]">
          <h2 className="section-heading">Tres rubros reales, listos para probar</h2>
          <p className="section-lead">
            Cada proyecto incluye capturas reales de sus pantallas clave, recorrido en video y
            acceso directo a la aplicación viva.
          </p>
        </div>

        <div className="flex flex-col gap-[var(--space-section)]">
          {siteConfig.projects.map((project, index) => {
            const activeCaptureId = activeTabByProject[project.id] ?? project.captures[0]!.id;
            const activeCapture =
              project.captures.find((c) => c.id === activeCaptureId) ?? project.captures[0]!;
            const isMobileShot = activeCapture.viewport === "mobile";

            return (
              <motion.article
                key={project.id}
                id={`proyecto-${project.id}`}
                initial={motionMode === "agency" ? { opacity: 0, y: 18 } : false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.44, ease: EASE_OUT }}
                className="grid grid-cols-1 items-start gap-[var(--space-xl)] border-t border-[var(--color-rule)] pt-[var(--space-2xl)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-[var(--space-2xl)]"
              >
                {/* Info + Actions Column */}
                <div className="flex min-w-0 flex-col gap-[var(--space-lg)]">
                  <div className="flex flex-col gap-[var(--space-xs)]">
                    <div className="flex items-center gap-[var(--space-sm)] text-[0.875rem] text-[var(--color-muted)]">
                      <span className="tabular-nums font-semibold text-[var(--color-accent-text)]">
                        {project.number}
                      </span>
                      <span>{project.niche}</span>
                    </div>
                    <h3 className="text-[1.85rem] font-medium leading-[1.1] tracking-[-0.022em] text-[var(--color-ink)]">
                      {project.name}
                    </h3>
                    <p className="mt-2.5 text-[1rem] leading-relaxed text-[var(--color-ink-2)]">
                      {project.summary}
                    </p>
                  </div>

                  <ul className="flex flex-col gap-3 border-t border-[var(--color-rule)] pt-[var(--space-md)] text-[0.9375rem] text-[var(--color-ink-2)]">
                    {project.highlights.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <Check
                          className="mt-1 h-4 w-4 shrink-0 text-[var(--color-accent-text)]"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-[var(--space-sm)] pt-1">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary"
                    >
                      <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Probar demo en vivo</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => handleVideoChange(project)}
                      className="btn-secondary"
                    >
                      <Film
                        className="h-4 w-4 shrink-0 text-[var(--color-accent-text)]"
                        aria-hidden="true"
                      />
                      <span>Ver video ({project.videoDurationLabel})</span>
                    </button>

                    {project.secondaryRoute && (
                      <a
                        href={project.secondaryRoute.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="nav-link underline decoration-[var(--color-rule-strong)] underline-offset-4"
                      >
                        {project.secondaryRoute.label}
                      </a>
                    )}
                  </div>
                </div>

                {/* Multi-Screen Real Capture Explorer with Spring Tab Indicator + Crossfade */}
                <div className="flex min-w-0 flex-col gap-[var(--space-md)]">
                  <div
                    role="tablist"
                    aria-label={`Capturas reales de ${project.name}`}
                    className="flex flex-wrap items-center gap-2.5"
                  >
                    {project.captures.map((cap) => {
                      const active = cap.id === activeCapture.id;
                      return (
                        <button
                          key={cap.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() =>
                            setActiveTabByProject((prev) => ({ ...prev, [project.id]: cap.id }))
                          }
                          className={`tab-pill inline-flex items-center gap-1.5 ${
                            active ? "tab-pill--active" : ""
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId={`capture-pill-${project.id}`}
                              transition={SPRING_TAB}
                              aria-hidden="true"
                              className="absolute inset-0 rounded-full bg-[var(--color-accent)]"
                            />
                          )}
                          <span className="relative z-10 inline-flex items-center gap-1.5">
                            {cap.viewport === "mobile" ? (
                              <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            ) : (
                              <Monitor className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            )}
                            <span>{cap.label}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <figure className="flex flex-col gap-[var(--space-sm)]">
                    <SpotlightSurface
                      enabled={motionMode === "agency"}
                      accentHex={project.accentHex}
                      className={`well-surface flex items-center justify-center overflow-hidden ${
                        isMobileShot ? "p-[var(--space-lg)]" : "p-0"
                      }`}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={activeCapture.id}
                          initial={{ opacity: 0, scale: 0.985 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.99 }}
                          transition={{ duration: 0.2, ease: EASE_OUT }}
                          className={isMobileShot ? "w-full flex justify-center" : "w-full"}
                        >
                          {isMobileShot ? (
                            <div className="relative aspect-[390/844] w-[min(100%,17rem)] overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-stage)]">
                              <Image
                                src={activeCapture.src}
                                alt={`${project.name} — ${activeCapture.label}`}
                                fill
                                sizes="272px"
                                className="object-cover object-top"
                              />
                            </div>
                          ) : (
                            <div className="relative aspect-[16/10] w-full">
                              <Image
                                src={activeCapture.src}
                                alt={`${project.name} — ${activeCapture.label}`}
                                fill
                                priority={index === 0 && activeCapture.id === "hero"}
                                sizes="(max-width: 1024px) 100vw, 58vw"
                                className="object-cover object-top"
                              />
                            </div>
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </SpotlightSurface>
                    <figcaption className="text-[0.875rem] text-[var(--color-muted)]">
                      {activeCapture.caption}
                    </figcaption>
                  </figure>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Vaul Drawer Video Player for Individual 8s Clips */}
      <Drawer.Root
        open={videoProject !== null}
        onOpenChange={(open) => {
          if (!open) handleVideoChange(null);
        }}
      >
        <Drawer.Portal>
          <Drawer.Overlay className="drawer-overlay fixed inset-0 z-50" />
          <Drawer.Content className="drawer-sheet fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92svh] max-w-4xl flex-col outline-none">
            <div className="mx-auto mt-3 mb-2 h-1.5 w-12 shrink-0 rounded-full bg-[var(--color-rule-strong)]" />
            {videoProject && (
              <div className="flex flex-col gap-[var(--space-md)] overflow-y-auto px-[var(--space-lg)] pb-[var(--space-xl)] pt-[var(--space-xs)]">
                <div className="flex items-start justify-between gap-[var(--space-md)]">
                  <div>
                    <Drawer.Title className="text-[1.375rem] font-medium tracking-[-0.02em] text-[var(--color-ink)]">
                      Recorrido en video: {videoProject.name}
                    </Drawer.Title>
                    <Drawer.Description className="mt-0.5 text-[0.875rem] text-[var(--color-ink-2)]">
                      Clip renderizado con HyperFrames a partir de capturas reales de la demo.
                    </Drawer.Description>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleVideoChange(null)}
                    aria-label="Cerrar reproductor"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--color-ink-2)] hover:bg-[var(--color-paper)]"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <div className="stage-frame relative aspect-video w-full">
                  <video
                    key={videoProject.videoSrc}
                    src={videoProject.videoSrc}
                    poster={videoProject.videoPoster}
                    controls
                    autoPlay
                    muted
                    playsInline
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-[var(--space-sm)]">
                  <p className="text-[0.875rem] text-[var(--color-muted)]">
                    Puedes abrir la demo interactiva completa para probar formularios y flujos.
                  </p>
                  <a
                    href={videoProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary min-h-11 px-5 text-[0.875rem]"
                  >
                    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Probar {videoProject.name}</span>
                  </a>
                </div>
              </div>
            )}
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </section>
  );
}
