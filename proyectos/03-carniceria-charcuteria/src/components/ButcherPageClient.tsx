"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { MotionConfig } from "motion/react";
import { Toaster, toast } from "sonner";
import {
  ClipboardList,
  ExternalLink,
  MapPin,
  MessageCircle,
  Navigation,
  ShoppingBag,
} from "lucide-react";
import { CartDrawer } from "@/components/CartDrawer";
import { CombosSection } from "@/components/CombosSection";
import { HeroSection } from "@/components/HeroSection";
import { Navbar } from "@/components/Navbar";
import { PriceListSection } from "@/components/PriceListSection";
import { WebBotWidget } from "@/components/WebBotWidget";
import { LenisSmoothScroll } from "@/components/motion/LenisSmoothScroll";
import { siteConfig } from "@/config/site.config";
import { formatUsd, type BcvRateResult, type CartOrderItem } from "@/lib/pricing";

export function ButcherPageClient() {
  const [bcv, setBcv] = useState<BcvRateResult>({
    rate: null,
    updatedAt: null,
    source: null,
  });
  const [cartItems, setCartItems] = useState<CartOrderItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [configDrawerOpen, setConfigDrawerOpen] = useState(false);
  const [botOpen, setBotOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void fetch("/api/bcv-rate")
      .then((res) => (res.ok ? (res.json() as Promise<BcvRateResult>) : null))
      .then((data) => {
        if (active && data && typeof data.rate === "number" && data.rate > 0) {
          setBcv(data);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const handleAddToCart = (item: CartOrderItem) => {
    setCartItems((prev) => [...prev, item]);
    toast.success(`${item.productName} agregado al pedido`);
  };

  const handleRemoveItem = (itemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  const cartSubtotalUsd = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.lineTotalUsd, 0),
    [cartItems],
  );

  return (
    <MotionConfig reducedMotion="user">
      <LenisSmoothScroll enabled paused={cartOpen || configDrawerOpen} />
      <div className="min-h-[100svh] pb-20 md:pb-0">
        <Toaster position="top-center" richColors />

        <div className="hero-canvas">
          <Navbar cartCount={cartItems.length} onOpenCart={() => setCartOpen(true)} />
          <HeroSection bcv={bcv} />
        </div>

        <main>
          <PriceListSection
            bcv={bcv}
            onAddToCart={handleAddToCart}
            onDrawerOpenChange={setConfigDrawerOpen}
          />
          <CombosSection bcv={bcv} onAddCombo={handleAddToCart} />

        {/* Location & Demo Tracking Band */}
        <section
          id="ubicacion"
          className="band-paper-2 py-[var(--space-3xl)] md:py-[var(--space-section)]"
        >
          <div className="butcher-container grid grid-cols-1 gap-[var(--space-2xl)] lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)]">
            <div className="flex flex-col gap-[var(--space-md)]">
              <h2 className="section-heading">Mostrador y despacho rápido</h2>
              <p className="section-lead">
                Retira sin hacer fila o solicita moto en nuestras zonas de cobertura.
              </p>
              <div className="flex items-start gap-[var(--space-xs)] border-t border-[var(--color-rule)] pt-[var(--space-md)] text-[0.9375rem]">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[var(--color-ink)]">{siteConfig.brand.zone}</p>
                  <p className="text-[var(--color-ink-2)]">{siteConfig.brand.landmark}</p>
                  <p className="mt-1 text-[0.875rem] text-[var(--color-muted)]">
                    {siteConfig.schedule.hoursLabel}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-[var(--space-sm)] pt-1">
                <a
                  href={siteConfig.brand.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Google Maps</span>
                </a>
                <a
                  href={siteConfig.brand.wazeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Waze</span>
                </a>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-[var(--space-md)] border-t border-[var(--color-rule)] pt-[var(--space-md)] lg:border-t-0 lg:border-l lg:pt-0 lg:pl-[var(--space-2xl)]">
              <div className="flex flex-col gap-[var(--space-sm)]">
                <h3 className="text-[1.375rem] font-semibold tracking-[-0.02em] text-[var(--color-ink)]">
                  Prueba el seguimiento y despacho demo
                </h3>
                <p className="text-[0.9375rem] leading-relaxed text-[var(--color-ink-2)]">
                  Explora las órdenes precargadas en vivo o abre la consola de despacho para
                  cambiar estados y copiar la lista diaria para WhatsApp.
                </p>
                <div className="flex flex-wrap gap-[var(--space-sm)] pt-2">
                  <Link href="/pedido/CAR-1001" className="btn-secondary">
                    Seguir #CAR-1001
                  </Link>
                  <Link href="/pedido/CAR-1002" className="btn-secondary">
                    Seguir #CAR-1002
                  </Link>
                  <Link href="/despacho" className="btn-primary">
                    <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Abrir /despacho (Demo)</span>
                  </Link>
                </div>
              </div>

              <p className="text-[0.8125rem] text-[var(--color-muted)]">
                {siteConfig.demoDisclaimer}
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--color-rule)] bg-[var(--color-paper)] py-[var(--space-2xl)]">
        <div className="butcher-container flex flex-col gap-[var(--space-lg)] md:flex-row md:items-end md:justify-between md:pr-56">
          <div>
            <p className="text-[1.125rem] font-semibold tracking-[-0.015em] text-[var(--color-ink)]">
              {siteConfig.brand.name}
            </p>
            <p className="mt-1 text-[0.875rem] text-[var(--color-ink-2)]">
              {siteConfig.brand.zone}, {siteConfig.brand.city}. WhatsApp:{" "}
              {siteConfig.contact.phoneDisplay}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-[var(--space-md)] text-[0.875rem]">
            <a href="#precios" className="text-[var(--color-ink-2)] hover:text-[var(--color-ink)]">
              Lista de precios
            </a>
            <a href="#combos" className="text-[var(--color-ink-2)] hover:text-[var(--color-ink)]">
              Combos
            </a>
            <Link href="/pedido/CAR-1001" className="text-[var(--color-ink-2)] hover:text-[var(--color-ink)]">
              Rastrear pedido
            </Link>
            <Link
              href="/despacho"
              className="font-medium text-[var(--color-accent)] hover:underline"
            >
              Panel /despacho (Demo)
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Cart Bar (< 768px) */}
      <div className="mobile-sticky-bar fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-rule)] px-[var(--space-md)] py-[var(--space-xs)] md:hidden">
        <div className="grid grid-cols-2 gap-[var(--space-xs)]">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="btn-primary min-h-12 w-full px-3 text-[0.875rem]"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {cartItems.length > 0
                ? `Pedido (${cartItems.length}) ${formatUsd(cartSubtotalUsd)}`
                : "Ver pedido"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setBotOpen((prev) => !prev)}
            className="btn-secondary min-h-12 w-full px-3 text-[0.875rem]"
          >
            <MessageCircle className="h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
            <span>{botOpen ? "Cerrar ayuda" : "Asistente"}</span>
          </button>
        </div>
      </div>

      <CartDrawer
        open={cartOpen}
        onOpenChange={setCartOpen}
        items={cartItems}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
        bcv={bcv}
      />

      <WebBotWidget bcv={bcv} isOpen={botOpen} onToggle={setBotOpen} />
    </div>
    </MotionConfig>
  );
}
