"use client";

import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { Calculator, Heart, MessageCircle } from "lucide-react";
import { Toaster, toast } from "sonner";
import { HeroSection } from "@/components/HeroSection";
import { InspirationMoodboardsSection } from "@/components/InspirationMoodboardsSection";
import { LookbookSection } from "@/components/LookbookSection";
import { Navbar } from "@/components/Navbar";
import { PoliciesLocationSection } from "@/components/PoliciesLocationSection";
import { QuoteBuilderSection } from "@/components/QuoteBuilderSection";
import { SocialShowcaseSection } from "@/components/SocialShowcaseSection";
import { WebBotWidget } from "@/components/WebBotWidget";
import { LenisSmoothScroll } from "@/components/motion/LenisSmoothScroll";
import { siteConfig, type LookbookItem } from "@/config/site.config";
import {
  DEFAULT_PALETTE,
  PALETTE_STORAGE_KEY,
  getPaletteOption,
  isAtelierPalette,
  type AtelierPaletteId,
} from "@/lib/palette";
import type { BcvRateResult } from "@/lib/pricing";

const FAVORITES_STORAGE_KEY = "atelier_nude_favorites_v1";

export function AtelierPageClient() {
  const [bcv, setBcv] = useState<BcvRateResult>({
    rate: null,
    updatedAt: null,
    source: null,
  });
  const [favorites, setFavorites] = useState<string[]>([]);
  const [selectedDesign, setSelectedDesign] = useState<LookbookItem | null>(
    siteConfig.lookbook[1] ?? null,
  );
  const [drawerDesign, setDrawerDesign] = useState<LookbookItem | null>(null);
  const [botOpen, setBotOpen] = useState(false);
  const [palette, setPalette] = useState<AtelierPaletteId>(DEFAULT_PALETTE);

  const activePalette = getPaletteOption(palette);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PALETTE_STORAGE_KEY);
      if (isAtelierPalette(saved)) {
        setPalette(saved);
        document.documentElement.dataset.theme = saved;
      } else {
        document.documentElement.dataset.theme = DEFAULT_PALETTE;
      }
    } catch {
      document.documentElement.dataset.theme = DEFAULT_PALETTE;
    }
  }, []);

  const handleChangePalette = (next: AtelierPaletteId) => {
    setPalette(next);
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(PALETTE_STORAGE_KEY, next);
    } catch {
      // Ignore storage write issues
    }
  };

  // Hydrate favorites from localStorage and handle ?design=set-XX deep-links
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          setFavorites(parsed.filter((id): id is string => typeof id === "string").slice(0, 3));
        }
      }
    } catch {
      // Ignore storage read issues
    }

    const params = new URLSearchParams(window.location.search);
    const deepLinkId = params.get("design");
    if (deepLinkId) {
      const matched = siteConfig.lookbook.find(
        (item) =>
          item.id.toLowerCase() === deepLinkId.toLowerCase() ||
          item.code.toLowerCase() === deepLinkId.toLowerCase(),
      );
      if (matched) {
        setSelectedDesign(matched);
        setDrawerDesign(matched);
      }
    }
  }, []);

  // Fetch BCV rate once cleanly
  useEffect(() => {
    let active = true;
    void fetch("/api/bcv-rate")
      .then((res) => (res.ok ? (res.json() as Promise<BcvRateResult>) : null))
      .then((data) => {
        if (active && data && typeof data.rate === "number" && data.rate > 0) {
          setBcv(data);
        }
      })
      .catch(() => {
        // Safe fallback remains active
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleFavorite = (designId: string) => {
    setFavorites((prev) => {
      let next: string[];
      if (prev.includes(designId)) {
        next = prev.filter((id) => id !== designId);
      } else if (prev.length >= 3) {
        toast.info("Puedes guardar hasta 3 diseños favoritos para comparar.");
        return prev;
      } else {
        next = [...prev, designId];
      }

      try {
        window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write issues
      }
      return next;
    });
  };

  const handleJumpToQuote = () => {
    const target = document.getElementById("cotizar");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <LenisSmoothScroll enabled paused={drawerDesign !== null} />
      <div data-theme={palette} className="min-h-[100svh] pb-20 md:pb-0">
      <Toaster position="top-center" richColors />

      <Navbar palette={palette} onChangePalette={handleChangePalette} />

      <main>
        <HeroSection bcv={bcv} palette={palette} />
        <LookbookSection
          bcv={bcv}
          favorites={favorites}
          palette={palette}
          spotlightHex={activePalette.spotlightHex}
          onToggleFavorite={handleToggleFavorite}
          onSelectDesignForQuote={setSelectedDesign}
          activeDrawerDesign={drawerDesign}
          onOpenDrawerDesign={setDrawerDesign}
        />
        <InspirationMoodboardsSection onSelectDesignForQuote={setSelectedDesign} />
        <QuoteBuilderSection
          selectedDesign={selectedDesign}
          onSelectDesign={setSelectedDesign}
          bcv={bcv}
          palette={palette}
        />
        <SocialShowcaseSection
          spotlightHex={activePalette.spotlightHex}
          onSelectDesignForQuote={setSelectedDesign}
        />
        <PoliciesLocationSection />
      </main>

      <footer className="border-t border-[var(--color-dark-rule)] bg-[var(--color-espresso)] py-[var(--space-2xl)]">
        <div className="atelier-container flex flex-col gap-[var(--space-lg)] md:flex-row md:items-end md:justify-between md:pr-56">
          <div className="flex max-w-[48ch] flex-col gap-[var(--space-xs)]">
            <p className="brand-wordmark text-[1.5rem] text-[var(--color-cream-ink)]">
              {siteConfig.brand.name}
            </p>
            <p className="text-[0.875rem] text-[var(--color-taupe-muted)]">
              {siteConfig.brand.zone}, {siteConfig.brand.city}. Instagram:{" "}
              {siteConfig.contact.instagram}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-[var(--space-md)] text-[0.875rem]">
            <a href="#catalogo" className="text-[var(--color-taupe-muted)] hover:text-[var(--color-cream-ink)]">
              Catálogo
            </a>
            <a href="#inspiracion" className="text-[var(--color-taupe-muted)] hover:text-[var(--color-cream-ink)]">
              Pinterest
            </a>
            <a href="#cotizar" className="text-[var(--color-taupe-muted)] hover:text-[var(--color-cream-ink)]">
              Cotizador
            </a>
            <a href="#redes" className="text-[var(--color-taupe-muted)] hover:text-[var(--color-cream-ink)]">
              Redes
            </a>
            <a href="#estudio" className="text-[var(--color-taupe-muted)] hover:text-[var(--color-cream-ink)]">
              Estudio
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Action Bar (< 768px) */}
      <div className="mobile-sticky-bar fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-dark-rule)] px-[var(--space-md)] py-[var(--space-xs)] md:hidden">
        <div className="grid grid-cols-3 gap-[var(--space-xs)]">
          <a
            href="#catalogo"
            className="btn-outline-dark min-h-12 w-full px-2 text-[0.8125rem]"
          >
            <Heart className="h-4 w-4 shrink-0 text-[var(--color-champagne)]" aria-hidden="true" />
            <span className="tabular-nums">Favoritos ({favorites.length})</span>
          </a>
          <button
            type="button"
            onClick={handleJumpToQuote}
            className="btn-champagne min-h-12 w-full px-2 text-[0.8125rem]"
          >
            <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Cotizar</span>
          </button>
          <button
            type="button"
            onClick={() => setBotOpen((prev) => !prev)}
            className="btn-outline-dark min-h-12 w-full px-2 text-[0.8125rem]"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Ayuda</span>
          </button>
        </div>
      </div>

      <WebBotWidget
        isOpen={botOpen}
        onToggle={setBotOpen}
        onJumpToQuote={handleJumpToQuote}
      />
    </div>
    </MotionConfig>
  );
}
