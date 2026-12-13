"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ClipboardList,
  ListFilter,
  MessageCircle,
  PackageSearch,
  Send,
  Truck,
  X,
} from "lucide-react";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
import { siteConfig, type ProductCategory } from "@/config/site.config";
import { formatUsd, type BcvRateResult } from "@/lib/pricing";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

type BotView = "menu" | "prices" | "track" | "delivery";

interface WebBotWidgetProps {
  bcv: BcvRateResult;
  isOpen: boolean;
  onToggle: (open: boolean) => void;
}

export function WebBotWidget({ bcv, isOpen, onToggle }: WebBotWidgetProps) {
  const router = useRouter();
  const [view, setView] = useState<BotView>("menu");
  const [priceCategory, setPriceCategory] = useState<ProductCategory>("res");
  const [trackCode, setTrackCode] = useState("CAR-1001");

  const handleClose = () => {
    onToggle(false);
    setView("menu");
  };

  const handleTrackSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = trackCode.trim().toUpperCase();
    if (!cleaned) return;
    handleClose();
    router.push(`/pedido/${encodeURIComponent(cleaned)}`);
  };

  const freeListHref = buildWhatsAppUrl(
    siteConfig.contact.whatsappNumber,
    "¡Hola! 👋 Quisiera enviar mi lista de mercado de carnicería y charcutería para hoy:\n\n• \n• \n\n¿Me confirman disponibilidad y total? [Ref: Web-Bot-Lista]",
  );

  const categoryProducts = siteConfig.products.filter(
    (p) => p.category === priceCategory && p.inStock,
  );

  return (
    <div className="fixed right-[var(--space-md)] bottom-[5.25rem] z-50 md:right-[var(--space-lg)] md:bottom-[var(--space-lg)]">
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            key="butcher-bot-panel"
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            style={{ transformOrigin: "bottom right" }}
            aria-label="Asistente de carnicería"
            className="bot-panel mb-[var(--space-sm)] flex w-[min(calc(100vw-2rem),23rem)] flex-col overflow-hidden"
          >
          <div className="flex items-center justify-between gap-[var(--space-sm)] border-b border-[var(--color-rule)] px-[var(--space-md)] py-[var(--space-sm)]">
            <div className="flex min-w-0 items-center gap-[var(--space-xs)]">
              {view !== "menu" && (
                <button
                  type="button"
                  onClick={() => setView("menu")}
                  aria-label="Volver al menú"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <div className="min-w-0">
                <p className="truncate text-[0.9375rem] font-semibold text-[var(--color-ink)]">
                  Asistente {siteConfig.brand.shortName}
                </p>
                <p className="truncate text-[0.75rem] text-[var(--color-muted)]">
                  {typeof bcv.rate === "number"
                    ? `BCV hoy: Bs. ${bcv.rate.toFixed(2)}`
                    : siteConfig.brand.priceListLabel}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Cerrar asistente"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex max-h-[25rem] flex-col gap-[var(--space-sm)] overflow-y-auto p-[var(--space-md)] text-[0.875rem]">
            {view === "menu" && (
              <>
                <p className="text-[var(--color-ink-2)]">
                  Consulta precios del día, rastrea un pedido activo o envía tu lista escrita por
                  WhatsApp.
                </p>
                <div className="flex flex-col gap-[var(--space-xs)]">
                  <button
                    type="button"
                    onClick={() => setView("prices")}
                    className="bot-action-btn"
                  >
                    <ListFilter className="h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                    <span>Precios del día por rubro</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setView("track")}
                    className="bot-action-btn"
                  >
                    <PackageSearch className="h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                    <span>Rastrear mi pedido (#CAR)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setView("delivery")}
                    className="bot-action-btn"
                  >
                    <Truck className="h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                    <span>Zonas y tarifas de delivery</span>
                  </button>

                  <a
                    href={freeListHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bot-action-btn"
                  >
                    <ClipboardList className="h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                    <span>Enviar lista escrita a WhatsApp</span>
                  </a>
                </div>
              </>
            )}

            {view === "prices" && (
              <div className="flex flex-col gap-[var(--space-sm)]">
                <div className="flex flex-wrap gap-1.5">
                  {(["res", "pollo", "charcuteria", "quesos"] as ProductCategory[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setPriceCategory(cat)}
                      className={`filter-pill min-h-8 px-3 text-[0.75rem] ${
                        priceCategory === cat ? "bg-[var(--color-ink)] filter-pill--active" : ""
                      }`}
                    >
                      {cat === "charcuteria" ? "Charcutería" : cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </button>
                  ))}
                </div>

                <ul className="divide-y divide-[var(--color-rule)]">
                  {categoryProducts.map((item) => (
                    <li key={item.id} className="flex items-baseline justify-between gap-2 py-2">
                      <span className="font-medium text-[var(--color-ink)]">{item.name}</span>
                      <span className="tabular-nums shrink-0 font-semibold text-[var(--color-accent)]">
                        {formatUsd(item.priceUsd)}/kg
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {view === "track" && (
              <form onSubmit={handleTrackSubmit} className="flex flex-col gap-[var(--space-sm)]">
                <p className="text-[var(--color-ink-2)]">
                  Ingresa tu código de orden (prueba con <strong>CAR-1001</strong> o{" "}
                  <strong>CAR-1002</strong>):
                </p>
                <input
                  type="text"
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value)}
                  placeholder="Ej. CAR-1001"
                  className="field-input tabular-nums"
                />
                <button type="submit" className="btn-primary w-full">
                  <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Ver estado en vivo</span>
                </button>
              </form>
            )}

            {view === "delivery" && (
              <div className="flex flex-col gap-[var(--space-xs)]">
                <p className="text-[var(--color-ink-2)]">
                  Entregas en moto en {siteConfig.delivery.etaMinutes}:
                </p>
                <ul className="divide-y divide-[var(--color-rule)]">
                  {siteConfig.delivery.zones.map((zone) => (
                    <li key={zone.id} className="flex items-baseline justify-between gap-2 py-2">
                      <span className="text-[var(--color-ink)]">{zone.label}</span>
                      <span className="tabular-nums shrink-0 font-semibold text-[var(--color-ink)]">
                        {zone.feeUsd === null ? "Por confirmar" : formatUsd(zone.feeUsd)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => onToggle(!isOpen)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Cerrar asistente" : "Abrir asistente y WhatsApp"}
        className="btn-primary hidden shadow-lg md:inline-flex"
      >
        {isOpen ? (
          <X className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>{isOpen ? "Cerrar" : "Asistente y WhatsApp"}</span>
      </button>
    </div>
  );
}
