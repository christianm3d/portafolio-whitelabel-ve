"use client";

import { useEffect, useRef, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import { ArrowDownRight, Layers, Moon, Pause, Play, Sparkles, Sun, Waves } from "lucide-react";
import { HubBotWidget } from "@/components/HubBotWidget";
import { ProjectShowcaseSection } from "@/components/ProjectShowcaseSection";
import { WhiteLabelDemoSection } from "@/components/WhiteLabelDemoSection";
import { HeroShaderBackdrop } from "@/components/motion/HeroShaderBackdrop";
import { LenisSmoothScroll } from "@/components/motion/LenisSmoothScroll";
import { ShowreelTiltStage } from "@/components/motion/ShowreelTiltStage";
import { MOTION_MODES, type HubTheme, type MotionMode } from "@/components/motion/types";
import { siteConfig } from "@/config/site.config";

const THEME_STORAGE_KEY = "estudio_hub_theme_v1";
const MOTION_STORAGE_KEY = "estudio_hub_motion_mode_v1";
const SPRING_PILL = { type: "spring" as const, duration: 0.34, bounce: 0.14 };

export function HubClient() {
  const [theme, setTheme] = useState<HubTheme>("dark");
  const [motionMode, setMotionMode] = useState<MotionMode>("refract");
  const [isPlaying, setIsPlaying] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
        document.documentElement.setAttribute("data-theme", savedTheme);
      }
      const savedMode = window.localStorage.getItem(MOTION_STORAGE_KEY);
      if (savedMode === "refract" || savedMode === "agency") {
        setMotionMode(savedMode);
      }
    } catch {
      // Keep defaults
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches && videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  }, []);

  const toggleTheme = () => {
    const next: HubTheme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  const selectMotionMode = (next: MotionMode) => {
    setMotionMode(next);
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  const toggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const activeMeta = MOTION_MODES[motionMode];

  return (
    <MotionConfig reducedMotion="user">
      <LenisSmoothScroll enabled={motionMode === "agency"} paused={isDrawerOpen} />

      <div className="min-h-[100svh]" data-motion-mode={motionMode}>
        <div className="hero-canvas">
          <HeroShaderBackdrop theme={theme} mode={motionMode} />

          <header className="sticky top-0 z-40 pt-[var(--space-md)]">
            <div className="hub-container">
              <nav
                aria-label="Navegación principal del portafolio"
                className="nav-glass flex min-h-16 items-center justify-between gap-[var(--space-sm)] px-[var(--space-sm)] sm:gap-[var(--space-md)] sm:px-[var(--space-lg)]"
              >
                <a
                  href="#inicio"
                  className="inline-flex min-w-0 items-center gap-[var(--space-xs)] font-semibold text-[var(--color-ink)]"
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                  >
                    <Layers className="h-4 w-4" />
                  </span>
                  <span className="truncate text-[0.95rem] tracking-[-0.015em]">
                    <span className="sm:hidden">{siteConfig.brand.shortName}</span>
                    <span className="hidden sm:inline">{siteConfig.brand.name}</span>
                  </span>
                </a>

                <div className="flex shrink-0 items-center gap-[var(--space-xs)] sm:gap-[var(--space-sm)]">
                  <a href="#proyectos" className="nav-link hidden lg:inline-flex">
                    Proyectos
                  </a>
                  <a href="#arquitectura" className="nav-link hidden lg:inline-flex">
                    Arquitectura
                  </a>

                  {/* Dual Visual Mode Switcher (Option 1 vs Option 2) */}
                  <div
                    role="group"
                    aria-label="Modo de efectos y animaciones"
                    className="mode-switcher"
                  >
                    {(["refract", "agency"] as const).map((modeId) => {
                      const item = MOTION_MODES[modeId];
                      const active = motionMode === modeId;
                      return (
                        <button
                          key={modeId}
                          type="button"
                          onClick={() => selectMotionMode(modeId)}
                          aria-pressed={active}
                          aria-label={`Activar ${item.engineLabel}`}
                          title={item.engineLabel}
                          className={`mode-pill ${active ? "mode-pill--active" : ""}`}
                        >
                          {active && (
                            <motion.span
                              layoutId="hub-motion-mode-pill"
                              transition={SPRING_PILL}
                              aria-hidden="true"
                              className="absolute inset-0 rounded-full bg-[var(--color-accent)]"
                            />
                          )}
                          <span className="relative z-10 inline-flex items-center gap-1.5">
                            {modeId === "refract" ? (
                              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            ) : (
                              <Waves className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            )}
                            <span className="sm:hidden">{item.shortLabel}</span>
                            <span className="hidden sm:inline">{item.label}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={
                      theme === "dark" ? "Cambiar a tema claro Refract" : "Cambiar a tema oscuro Dusk"
                    }
                    className="theme-toggle"
                  >
                    {theme === "dark" ? (
                      <>
                        <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="hidden md:inline">Refract claro</span>
                      </>
                    ) : (
                      <>
                        <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="hidden md:inline">Dusk oscuro</span>
                      </>
                    )}
                  </button>
                </div>
              </nav>
            </div>
          </header>

          {/* Hero with Live Looping HyperFrames Master Showreel */}
          <section
            id="inicio"
            className="relative z-10 flex min-h-[calc(100svh-5.25rem)] items-center py-[var(--space-lg)] md:py-[var(--space-xl)]"
          >
            <div className="hub-container">
              <div className="grid grid-cols-1 items-center gap-[var(--space-xl)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-[var(--space-2xl)]">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
                  className="flex min-w-0 flex-col items-start gap-[var(--space-lg)]"
                >
                  <div className="flex flex-col gap-[var(--space-md)]">
                    <h1 className="hero-heading">{siteConfig.brand.heroHeadline}</h1>
                    <p className="hero-lead">{siteConfig.brand.heroSubheadline}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
                    <a href="#proyectos" className="btn-primary">
                      <span>Explorar los 3 demos</span>
                      <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </a>
                    <a href="#arquitectura" className="btn-secondary">
                      <span>Cómo funciona White-Label</span>
                    </a>
                  </div>

                  <div className="w-full border-t border-[var(--color-rule)] pt-5">
                    <ul className="grid grid-cols-1 gap-3 text-[0.875rem] sm:grid-cols-3">
                      {siteConfig.projects.map((p) => (
                        <li key={p.id}>
                          <a
                            href={`#proyecto-${p.id}`}
                            className="inline-flex items-baseline gap-1.5 font-medium text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                          >
                            <span className="tabular-nums text-[var(--color-accent-text)]">
                              {p.number}
                            </span>
                            <span>{p.name.split(" ")[0]}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>

                {/* Master Showreel Video Stage with 3D Tilt + accessible Play/Pause control */}
                <motion.div
                  initial={{ opacity: 0, y: 14, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.06, ease: [0.23, 1, 0.32, 1] }}
                  className="flex flex-col gap-[var(--space-xs)]"
                >
                  <ShowreelTiltStage mode={motionMode}>
                    <video
                      ref={videoRef}
                      src={siteConfig.showreel.src}
                      poster={siteConfig.showreel.poster}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={toggleVideo}
                      aria-label={isPlaying ? "Pausar showreel" : "Reproducir showreel"}
                      className="video-ctrl absolute bottom-[var(--space-md)] left-[var(--space-md)] z-20"
                    >
                      {isPlaying ? (
                        <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span className="tabular-nums">
                        {isPlaying ? "Pausar" : "Reproducir"} ({siteConfig.showreel.durationLabel})
                      </span>
                    </button>
                  </ShowreelTiltStage>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[0.8125rem] text-[var(--color-muted)]">
                    <p>{siteConfig.showreel.caption}</p>
                    <p className="font-medium text-[var(--color-accent-text)]">
                      {activeMeta.engineLabel}
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>
        </div>

        <main>
          <ProjectShowcaseSection
            motionMode={motionMode}
            onDrawerOpenChange={setIsDrawerOpen}
          />
          <WhiteLabelDemoSection motionMode={motionMode} />
        </main>

        <footer className="border-t border-[var(--color-rule)] bg-[var(--color-paper)] py-[var(--space-2xl)]">
          <div className="hub-container flex flex-col gap-[var(--space-md)] md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[1.125rem] font-semibold tracking-[-0.015em] text-[var(--color-ink)]">
                {siteConfig.brand.name}
              </p>
              <p className="mt-1 text-[0.875rem] text-[var(--color-muted)]">
                {siteConfig.brand.contactNote}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-[var(--space-md)] text-[0.875rem]">
              {siteConfig.projects.map((p) => (
                <a
                  key={p.id}
                  href={p.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                >
                  {p.name}
                </a>
              ))}
            </div>
          </div>
        </footer>

        <HubBotWidget />
      </div>
    </MotionConfig>
  );
}
