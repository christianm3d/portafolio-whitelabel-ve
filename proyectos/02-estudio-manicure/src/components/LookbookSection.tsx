"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Drawer } from "vaul";
import { ChevronRight, Clock, Heart, MessageCircle, Palette, Plus, X } from "lucide-react";
import { SpotlightSurface } from "@/components/motion/SpotlightSurface";
import {
  resolveLookbookForPalette,
  siteConfig,
  type LookbookItem,
  type NailStyle,
  type NailTechnique,
} from "@/config/site.config";
import type { AtelierPaletteId } from "@/lib/palette";
import { formatDurationEs } from "@/lib/duration";
import {
  BCV_UNAVAILABLE_LABEL,
  convertUsdToVes,
  formatUsd,
  formatVes,
  type BcvRateResult,
} from "@/lib/pricing";
import {
  buildFavoritesWhatsAppMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";

const SPRING_PILL = { type: "spring" as const, duration: 0.34, bounce: 0.14 };
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const TECHNIQUE_LABELS: Record<"all" | NailTechnique, string> = {
  all: "Todas las técnicas",
  "rubber-base": "Rubber Base",
  semipermanente: "Semipermanente",
  "soft-gel": "Soft Gel",
  acrilico: "Acrílico",
  pedicure: "Pedicure",
};

const STYLE_LABELS: Record<"all" | NailStyle, string> = {
  all: "Todos los estilos",
  clean: "Clean",
  french: "French",
  chrome: "Chrome",
  "nail-art": "Nail Art",
};

interface LookbookSectionProps {
  bcv: BcvRateResult;
  favorites: string[];
  palette: AtelierPaletteId;
  spotlightHex: string;
  onToggleFavorite: (designId: string) => void;
  onSelectDesignForQuote: (design: LookbookItem) => void;
  activeDrawerDesign: LookbookItem | null;
  onOpenDrawerDesign: (design: LookbookItem | null) => void;
}

export function LookbookSection({
  bcv,
  favorites,
  palette,
  spotlightHex,
  onToggleFavorite,
  onSelectDesignForQuote,
  activeDrawerDesign,
  onOpenDrawerDesign,
}: LookbookSectionProps) {
  const [technique, setTechnique] = useState<"all" | NailTechnique>("all");
  const [styleFilter, setStyleFilter] = useState<"all" | NailStyle>("all");
  const [parallaxOffset, setParallaxOffset] = useState(0);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const themedLookbook = useMemo(
    () => siteConfig.lookbook.map((item) => resolveLookbookForPalette(item, palette)),
    [palette],
  );

  const resolvedDrawerDesign = useMemo(
    () => (activeDrawerDesign ? resolveLookbookForPalette(activeDrawerDesign, palette) : null),
    [activeDrawerDesign, palette],
  );

  const filtered = useMemo(() => {
    return themedLookbook.filter((item) => {
      if (technique !== "all" && item.technique !== technique) return false;
      if (styleFilter !== "all" && item.style !== styleFilter) return false;
      return true;
    });
  }, [themedLookbook, technique, styleFilter]);

  // Subtle GPU-only parallax (±12px) on desktop >= 1024px ONLY when >= 4 designs show
  const parallaxEnabled = filtered.length >= 4;

  useEffect(() => {
    if (!parallaxEnabled || typeof window === "undefined") {
      setParallaxOffset(0);
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopMq = window.matchMedia("(min-width: 1024px)");
    if (reducedMotion.matches || !desktopMq.matches) {
      setParallaxOffset(0);
      return;
    }

    let rafId = 0;
    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const el = gridRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight;
        if (rect.bottom < 0 || rect.top > vh) return;
        const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
        const delta = Math.round((progress - 0.5) * 24); // ±12px
        setParallaxOffset(delta);
      });
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [parallaxEnabled]);

  const favoriteItems = useMemo(
    () => themedLookbook.filter((item) => favorites.includes(item.id)),
    [themedLookbook, favorites],
  );

  const favoritesWhatsAppHref =
    favoriteItems.length > 0
      ? buildWhatsAppUrl(
          siteConfig.contact.whatsappNumber,
          buildFavoritesWhatsAppMessage(favoriteItems, siteConfig.brand.siteUrl),
        )
      : "#";

  const handleSelectAndJump = (design: LookbookItem) => {
    onSelectDesignForQuote(design);
    onOpenDrawerDesign(null);
    const target = document.getElementById("cotizar");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      id="catalogo"
      className="band-espresso-2 py-[var(--space-3xl)] md:py-[var(--space-section)]"
    >
      <div className="atelier-container">
        {/* Editorial numbered header + N99° inspo dock */}
        <div className="flex flex-col gap-[var(--space-lg)] lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-[48ch] flex-col gap-[var(--space-sm)]">
            <h2 className="section-heading text-[var(--color-cream-ink)]">
              <span className="mr-3 tabular-nums text-[var(--color-champagne)]">01</span>
              Lookbook curado del estudio
            </h2>
            <p className="section-lead text-[var(--color-taupe-muted)]">
              Guarda tus favoritos con el corazón o pulsa <span className="font-semibold text-[var(--color-cream-ink)]">+</span> para llevar el diseño directo al cotizador.
            </p>
          </div>

          {/* Signature N99° / The Nail Bar floating inspo dock */}
          {favoriteItems.length > 0 && (
            <div className="n99-dock inline-flex w-fit flex-wrap items-center gap-3 py-2 pl-2.5 pr-2">
              <div className="flex -space-x-2">
                {favoriteItems.slice(0, 3).map((fav) => (
                  <span
                    key={fav.id}
                    className="relative h-8 w-8 overflow-hidden rounded-full border-2 border-[var(--color-espresso)]"
                  >
                    <Image
                      src={fav.image}
                      alt={fav.title}
                      fill
                      sizes="32px"
                      className="object-cover"
                    />
                  </span>
                ))}
              </div>
              <span className="text-[0.8125rem] font-medium text-[var(--color-cream-ink)]">
                {favoriteItems.length}{" "}
                {favoriteItems.length === 1 ? "diseño guardado" : "diseños guardados"}
              </span>
              <a
                href={favoritesWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-champagne min-h-[36px] px-4 text-[0.8125rem]"
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Enviar inspo</span>
              </a>
            </div>
          )}
        </div>

        {/* Editorial underline technique tabs + style filter chips */}
        <div className="mt-[var(--space-xl)] flex flex-col gap-[var(--space-md)]">
          <div
            role="tablist"
            aria-label="Filtrar por técnica"
            className="flex flex-wrap items-center gap-6 border-b border-[var(--color-dark-rule)]"
          >
            {(["all", "rubber-base", "semipermanente", "soft-gel"] as const).map((key) => {
              const active = technique === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTechnique(key)}
                  className={`editorial-tab ${active ? "editorial-tab--active" : ""}`}
                >
                  <span>{TECHNIQUE_LABELS[key]}</span>
                  {active && (
                    <motion.span
                      layoutId="manicure-tech-line"
                      transition={SPRING_PILL}
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-px h-[2px] bg-[var(--color-champagne)]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div
            role="tablist"
            aria-label="Filtrar por estilo"
            className="flex flex-wrap items-center gap-2"
          >
            {(Object.keys(STYLE_LABELS) as Array<"all" | NailStyle>).map((key) => {
              const active = styleFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStyleFilter(key)}
                  className={`style-chip ${active ? "style-chip--active" : ""}`}
                >
                  {active && (
                    <motion.span
                      layoutId="manicure-style-pill"
                      transition={SPRING_PILL}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[var(--color-champagne)]"
                    />
                  )}
                  <span className="relative z-10">{STYLE_LABELS[key]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Editorial Bento Lookbook (7/5 + 5/7 rhythm) */}
        {filtered.length === 0 ? (
          <div className="mt-[var(--space-xl)] border-t border-[var(--color-dark-rule)] pt-[var(--space-lg)]">
            <p className="text-[1rem] text-[var(--color-taupe-muted)]">
              No hay diseños que combinen esa técnica y estilo. Puedes restablecer los filtros o
              enviarnos tu foto de inspiración por el asistente.
            </p>
            <button
              type="button"
              onClick={() => {
                setTechnique("all");
                setStyleFilter("all");
              }}
              className="btn-outline-dark mt-[var(--space-md)]"
            >
              Ver todo el catálogo
            </button>
          </div>
        ) : (
          <motion.div
            layout
            ref={gridRef}
            className="mt-[var(--space-xl)] grid grid-cols-1 gap-[var(--space-lg)] md:grid-cols-12"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((item, idx) => {
                const isFav = favorites.includes(item.id);
                const ves = convertUsdToVes(item.basePriceUsd, bcv.rate);
                const isWideBento =
                  filtered.length >= 4 && (idx % 4 === 0 || idx % 4 === 3);
                const colSpanClass =
                  filtered.length >= 4
                    ? isWideBento
                      ? "md:col-span-7"
                      : "md:col-span-5"
                    : "md:col-span-6";
                const yShift = parallaxEnabled
                  ? idx % 2 === 1
                    ? parallaxOffset
                    : -Math.round(parallaxOffset * 0.4)
                  : 0;
                const indexLabel = String(idx + 1).padStart(2, "0");

                return (
                  <motion.article
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 12, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.985 }}
                    transition={{ duration: 0.24, ease: EASE_OUT }}
                    style={
                      parallaxEnabled && yShift !== 0
                        ? { transform: `translate3d(0, ${yShift}px, 0)` }
                        : undefined
                    }
                    className={`lookbook-item h-full ${colSpanClass}`}
                  >
                    <SpotlightSurface
                      accentHex={spotlightHex}
                      className="editorial-tile card-interactive flex h-full flex-col p-3.5"
                    >
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => onOpenDrawerDesign(item)}
                          className="relative block h-[300px] w-full overflow-hidden rounded-[var(--radius-inner)] bg-[var(--color-espresso)] text-left sm:h-[340px] lg:h-[370px]"
                          aria-label={`Ver detalles de ${item.title} (${item.code})`}
                        >
                          <Image
                            src={item.image}
                            alt={`${item.title} — ${TECHNIQUE_LABELS[item.technique]}`}
                            fill
                            sizes={
                              isWideBento
                                ? "(max-width: 768px) 100vw, 58vw"
                                : "(max-width: 768px) 100vw, 42vw"
                            }
                            className="object-cover object-center"
                          />
                          <div
                            aria-hidden="true"
                            className="stage-scrim pointer-events-none absolute inset-0"
                          />
                        </button>

                        {/* Editorial index badge top-left */}
                        <span className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--glass-dark-bg)] px-3 py-1 text-[0.75rem] font-medium text-[var(--color-cream-ink)]">
                          <span className="tabular-nums text-[var(--color-champagne)]">
                            {indexLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{item.code}</span>
                        </span>

                        {/* Top-right favorite heart (N99° language) */}
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(item.id)}
                          aria-pressed={isFav}
                          aria-label={
                            isFav
                              ? `Quitar ${item.title} de favoritos`
                              : `Guardar ${item.title} en favoritos`
                          }
                          className={`fav-btn absolute top-3 right-3 ${
                            isFav ? "fav-btn--active" : ""
                          }`}
                        >
                          <Heart
                            className={`h-4 w-4 ${isFav ? "fill-current" : ""}`}
                            aria-hidden="true"
                          />
                        </button>

                        {/* Bottom-right quick-add '+' to QuoteBuilder (N99° language) */}
                        <button
                          type="button"
                          onClick={() => handleSelectAndJump(item)}
                          aria-label={`Elegir ${item.title} en el cotizador`}
                          title="Llevar al cotizador"
                          className="quick-add-btn absolute right-3 bottom-3"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>

                        {/* Bottom-left price pill */}
                        <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center rounded-full bg-[var(--glass-dark-bg)] px-3 py-1 text-[0.8125rem] font-semibold tabular-nums text-[var(--color-cream-ink)]">
                          {formatUsd(item.basePriceUsd)}
                        </span>
                      </div>

                      {/* Editorial caption row */}
                      <div className="flex flex-1 flex-col gap-1.5 px-1.5 pt-3.5 pb-1">
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="font-editorial truncate text-[1.5rem] font-medium leading-tight text-[var(--color-cream-ink)]">
                            {item.title}
                          </h3>
                          <span className="shrink-0 tabular-nums text-[0.75rem] font-medium text-[var(--color-taupe-muted)]">
                            {formatDurationEs(item.durationMin)}
                          </span>
                        </div>
                        <p className="line-clamp-2 min-h-[2.6rem] text-[0.875rem] leading-relaxed text-[var(--color-taupe-muted)]">
                          {item.description}
                        </p>
                        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--color-dark-rule)] pt-2.5">
                          <span className="truncate tabular-nums text-[0.75rem] text-[var(--color-taupe-muted)]">
                            {TECHNIQUE_LABELS[item.technique]} ·{" "}
                            {ves !== null ? `Aprox. ${formatVes(ves)}` : BCV_UNAVAILABLE_LABEL}
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenDrawerDesign(item)}
                            className="inline-flex shrink-0 items-center gap-0.5 text-[0.8125rem] font-semibold text-[var(--color-champagne)] hover:underline"
                          >
                            <span>Ver ficha</span>
                            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </SpotlightSurface>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Native tactile Vaul Drawer for inspecting a Lookbook design */}
      <Drawer.Root
        open={activeDrawerDesign !== null}
        onOpenChange={(open) => {
          if (!open) onOpenDrawerDesign(null);
        }}
      >
        <Drawer.Portal>
          <Drawer.Overlay className="drawer-overlay fixed inset-0 z-50" />
          <Drawer.Content className="drawer-sheet fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[90svh] max-w-2xl flex-col outline-none">
            <div className="mx-auto mt-3 mb-2 h-1.5 w-12 shrink-0 rounded-full bg-[var(--color-rule-strong)]" />
            {resolvedDrawerDesign && (
              <div className="flex flex-col gap-[var(--space-lg)] overflow-y-auto px-[var(--space-lg)] pb-[var(--space-xl)] pt-[var(--space-xs)]">
                <div className="flex items-start justify-between gap-[var(--space-md)]">
                  <div>
                    <Drawer.Title className="font-editorial text-[1.75rem] font-medium leading-tight text-[var(--color-ink)]">
                      {resolvedDrawerDesign.title}
                    </Drawer.Title>
                    <Drawer.Description className="mt-1 text-[0.875rem] text-[var(--color-ink-2)]">
                      {resolvedDrawerDesign.code} · {TECHNIQUE_LABELS[resolvedDrawerDesign.technique]}
                    </Drawer.Description>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDrawerDesign(null)}
                    aria-label="Cerrar detalle del diseño"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-[var(--space-lg)] sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-inner)]">
                    <Image
                      src={resolvedDrawerDesign.image}
                      alt={resolvedDrawerDesign.title}
                      fill
                      sizes="(max-width: 640px) 90vw, 240px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex flex-col justify-between gap-[var(--space-md)]">
                    <div className="flex flex-col gap-[var(--space-sm)]">
                      <p className="text-[0.9375rem] leading-relaxed text-[var(--color-ink-2)]">
                        {resolvedDrawerDesign.description}
                      </p>

                      <dl className="flex flex-col gap-2 border-t border-[var(--color-rule)] pt-[var(--space-sm)] text-[0.875rem]">
                        <div className="flex items-baseline justify-between gap-2">
                          <dt className="text-[var(--color-muted)]">Precio base</dt>
                          <dd className="tabular-nums font-semibold text-[var(--color-ink)]">
                            {formatUsd(resolvedDrawerDesign.basePriceUsd)}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                          <dt className="text-[var(--color-muted)]">Largo incluido</dt>
                          <dd className="font-medium text-[var(--color-ink)]">
                            {siteConfig.lengthSurcharges[resolvedDrawerDesign.lengthIncluded].label}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                          <dt className="text-[var(--color-muted)]">Tiempo en estudio</dt>
                          <dd className="tabular-nums inline-flex items-center gap-1 font-medium text-[var(--color-ink)]">
                            <Clock className="h-3.5 w-3.5 text-[var(--color-accent)]" aria-hidden="true" />
                            <span>{formatDurationEs(resolvedDrawerDesign.durationMin)}</span>
                          </dd>
                        </div>
                        {resolvedDrawerDesign.includedAddonIds &&
                          resolvedDrawerDesign.includedAddonIds.length > 0 && (
                            <div className="flex items-baseline justify-between gap-2">
                              <dt className="text-[var(--color-muted)]">Efecto incluido</dt>
                              <dd className="text-right font-medium text-[var(--color-accent)]">
                                {resolvedDrawerDesign.includedAddonIds
                                  .map(
                                    (id) =>
                                      siteConfig.addons.find((a) => a.id === id)?.label ?? id,
                                  )
                                  .join(", ")}{" "}
                                ($0)
                              </dd>
                            </div>
                          )}
                      </dl>
                    </div>

                    <div className="flex flex-col gap-[var(--space-xs)]">
                      <button
                        type="button"
                        onClick={() => handleSelectAndJump(resolvedDrawerDesign)}
                        className="btn-primary w-full"
                      >
                        <Palette className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Cotizar este diseño</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleFavorite(resolvedDrawerDesign.id)}
                        className="btn-secondary w-full"
                      >
                        <Heart
                          className={`h-4 w-4 shrink-0 ${
                            favorites.includes(resolvedDrawerDesign.id)
                              ? "fill-current text-[var(--color-accent)]"
                              : ""
                          }`}
                          aria-hidden="true"
                        />
                        <span>
                          {favorites.includes(resolvedDrawerDesign.id)
                            ? "Guardado en favoritos"
                            : "Guardar en favoritos (máx. 3)"}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </section>
  );
}
